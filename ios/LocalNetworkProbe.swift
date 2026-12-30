import Foundation
import Network
import UIKit

/// iOS has no API that reports the Local Network permission, so this advertises a Bonjour
/// service and browses for it. Finding it means access is granted; a `PolicyDenied` error from
/// the browser means it's denied. The first run also shows the system prompt.
final class LocalNetworkProbe {
  enum Outcome {
    case granted
    case denied
    case failed(String)
  }

  /// Must be listed in the app's `NSBonjourServices`; the config plugin adds it.
  static let serviceType = "_expolocalnet._tcp"

  private static let policyDenied = DNSServiceErrorType(kDNSServiceErr_PolicyDenied)
  private static let noAuth = DNSServiceErrorType(kDNSServiceErr_NoAuth)
  /// Probes in flight, kept alive until they finish.
  private static var probes = [ObjectIdentifier: LocalNetworkProbe]()

  private let queue = DispatchQueue(label: "expo.modules.localnetwork.probe")
  private let serviceName = "expo-local-network-\(UUID().uuidString.prefix(8))"
  private let waitForAnswer: Bool
  private let timeout: TimeInterval
  private var listener: NWListener?
  private var browser: NWBrowser?
  private var completion: ((Outcome) -> Void)?
  private var sawPolicyDenied = false
  private var activeObserver: NSObjectProtocol?

  /// - Parameters:
  ///   - waitForAnswer: true when this run may show the prompt. The browser reports
  ///     `PolicyDenied` while the prompt is still on screen, so only a denial seen once the app
  ///     is active again counts.
  ///   - timeout: how long to wait for an answer when no prompt can be showing.
  static func run(waitForAnswer: Bool, timeout: TimeInterval = 3, completion: @escaping (Outcome) -> Void) {
    let probe = LocalNetworkProbe(waitForAnswer: waitForAnswer, timeout: timeout)
    let id = ObjectIdentifier(probe)
    DispatchQueue.main.async {
      probes[id] = probe
      probe.start { outcome in
        DispatchQueue.main.async {
          probes[id] = nil
          completion(outcome)
        }
      }
    }
  }

  private init(waitForAnswer: Bool, timeout: TimeInterval) {
    self.waitForAnswer = waitForAnswer
    self.timeout = timeout
  }

  private func start(completion: @escaping (Outcome) -> Void) {
    self.completion = completion
    do {
      let listener = try NWListener(using: .tcp)
      listener.service = NWListener.Service(name: serviceName, type: Self.serviceType)
      listener.newConnectionHandler = { $0.cancel() }
      listener.stateUpdateHandler = { [weak self] state in
        if case .failed(let error) = state {
          self?.handle(error)
        }
      }
      self.listener = listener
      listener.start(queue: queue)
    } catch {
      finish(.failed("Could not start the local network check: \(error.localizedDescription)"))
      return
    }

    let parameters = NWParameters()
    parameters.includePeerToPeer = false
    let browser = NWBrowser(for: .bonjour(type: Self.serviceType, domain: nil), using: parameters)
    browser.browseResultsChangedHandler = { [weak self] results, _ in
      guard let self else { return }
      let found = results.contains { result in
        if case .service(let name, _, _, _) = result.endpoint {
          return name == self.serviceName
        }
        return false
      }
      if found {
        self.finish(.granted)
      }
    }
    browser.stateUpdateHandler = { [weak self] state in
      switch state {
      case .waiting(let error), .failed(let error):
        self?.handle(error)
      default:
        break
      }
    }
    self.browser = browser
    browser.start(queue: queue)

    if !waitForAnswer {
      queue.asyncAfter(deadline: .now() + timeout) { [weak self] in
        // No answer in time: Bonjour gave neither a result nor a denial.
        self?.finish(.denied)
      }
    }
  }

  private func handle(_ error: NWError) {
    guard case .dns(let code) = error else {
      finish(.failed("The local network check failed: \(error)"))
      return
    }
    if code == Self.noAuth {
      finish(.failed(
        "\(Self.serviceType) is missing from NSBonjourServices in Info.plist. Add the expo-local-network config plugin to app.json and rebuild."
      ))
    } else if code == Self.policyDenied {
      policyDenied()
    } else {
      finish(.failed("The local network check failed with DNS error \(code)."))
    }
  }

  private func policyDenied() {
    guard waitForAnswer else {
      finish(.denied)
      return
    }
    guard !sawPolicyDenied else { return }
    sawPolicyDenied = true
    // While the prompt is up the app is inactive. Once it's active again the user has answered:
    // an "Allow" makes the browser find the service within a moment.
    DispatchQueue.main.async { [weak self] in
      guard let self else { return }
      if UIApplication.shared.applicationState == .active {
        self.denyAfterGrace()
      } else {
        self.activeObserver = NotificationCenter.default.addObserver(
          forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main
        ) { [weak self] _ in
          self?.denyAfterGrace()
        }
      }
    }
  }

  private func denyAfterGrace() {
    queue.asyncAfter(deadline: .now() + 1.5) { [weak self] in
      self?.finish(.denied)
    }
  }

  /// Runs on `queue` or the main queue; only the first outcome counts.
  private func finish(_ outcome: Outcome) {
    queue.async { [self] in
      guard let completion else { return }
      self.completion = nil
      browser?.cancel()
      listener?.cancel()
      browser = nil
      listener = nil
      DispatchQueue.main.async { [self] in
        if let activeObserver {
          NotificationCenter.default.removeObserver(activeObserver)
          self.activeObserver = nil
        }
      }
      completion(outcome)
    }
  }
}
