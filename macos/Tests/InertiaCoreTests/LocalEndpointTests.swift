import XCTest
@testable import InertiaCore

final class LocalEndpointTests: XCTestCase {
    func testLocalHosts() {
        for address in ["http://localhost:3847", "http://127.0.0.1:3847", "http://[::1]:3847", "http://app.localhost"] {
            XCTAssertTrue(LocalEndpoint.isLocal(URL(string: address)!), address)
        }
    }

    func testRemoteHostsAreNotLocal() {
        for address in ["https://inertia.it.com", "https://localhost.evil.com", "http://192.168.1.5:3847"] {
            XCTAssertFalse(LocalEndpoint.isLocal(URL(string: address)!), address)
        }
    }

    func testOnlyTheBuildFolderAppIsADevelopmentBuild() {
        XCTAssertTrue(LocalEndpoint.isDevelopmentBuild(bundlePath: "/Users/a/inertia/build/Inertia.app"))
        XCTAssertFalse(LocalEndpoint.isDevelopmentBuild(bundlePath: "/Applications/Inertia.app"))
    }

    func testRepositoryRootIsTheFolderAboveBuild() {
        XCTAssertEqual(LocalEndpoint.repositoryRoot(bundlePath: "/Users/a/inertia/build/Inertia.app"), "/Users/a/inertia")
        XCTAssertNil(LocalEndpoint.repositoryRoot(bundlePath: "/Applications/Inertia.app"))
        XCTAssertNil(LocalEndpoint.repositoryRoot(bundlePath: "/build/Inertia.app"))
    }

    func testServerChoiceEndpoints() {
        XCTAssertTrue(LocalEndpoint.isLocal(URL(string: ServerChoice.local.api)!))
        XCTAssertTrue(LocalEndpoint.isLocal(URL(string: ServerChoice.local.web)!))
        XCTAssertFalse(LocalEndpoint.isLocal(URL(string: ServerChoice.cloud.api)!))
        XCTAssertEqual(ServerChoice(rawValue: "local"), .local)
        XCTAssertNil(ServerChoice(rawValue: "other"))
    }

    func testOnlyTheGuestTokenIsAGuest() {
        XCTAssertTrue(GuestSession.isGuest(token: "guest"))
        XCTAssertFalse(GuestSession.isGuest(token: "local-development"))
        XCTAssertFalse(GuestSession.isGuest(token: nil))
    }
}
