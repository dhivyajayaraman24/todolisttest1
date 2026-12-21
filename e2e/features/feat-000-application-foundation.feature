Feature: FEAT-000 Application Foundation

  @FEAT-000 @FAC-001
  Scenario: Preview health endpoint reports readiness
    Given the preview service is available
    When a client sends a GET request to the preview health endpoint
    Then the response status is 200
    And the response body is JSON with status ok
    And the response does not include user data

  @FEAT-000 @FAC-002
  Scenario: Unsigned clients receive the React entry point and build assets
    Given the preview service has a compiled React build
    When an unsigned client sends a GET request to the application root
    Then the response status is 200
    And the response media type is text/html
    And the response is the React HTML entry point
    When the client requests an application asset referenced by that entry point
    Then the asset response status is 200
    And the asset response media type matches the referenced asset type

  @FEAT-000 @FAC-002
  Scenario: Missing compiled assets return not found
    Given the preview service has a compiled React build
    When a client sends a GET request for a missing compiled asset
    Then the response status is 404
    And the response is not the React HTML entry point
