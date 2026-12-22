Feature: FEAT-001 Personal To-Do List

  @FEAT-001 @FAC-001
  Scenario: First use starts empty and adds a task with the add button
    Given a fresh browser has no saved tasks
    When the visitor opens the to-do list
    Then the list says No tasks yet
    And the totals show 0 open and 0 done
    When the visitor enters Send invoice and adds it with the add button
    Then Send invoice appears as Open
    And Send invoice offers Mark done
    And the totals show 1 open and 0 done
    And the task title field is empty and focused

  @FEAT-001 @FAC-001
  Scenario: First use adds a task with Enter
    Given a fresh browser has no saved tasks
    When the visitor opens the to-do list
    And the visitor enters Send invoice and submits it from the keyboard
    Then Send invoice appears as Open
    And Send invoice offers Mark done
    And the totals show 1 open and 0 done
    And the task title field is empty and focused

  @FEAT-001 @FAC-002
  Scenario: Empty task titles are rejected and can be corrected
    Given a fresh browser has no saved tasks
    When the visitor submits an empty task title
    Then no task is added
    And the form says Enter a task title.
    And the invalid task title field is focused
    When the visitor corrects the title to Send invoice and adds it
    Then the validation feedback is cleared
    And Send invoice appears as Open
    And the totals show 1 open and 0 done

  @FEAT-001 @FAC-002
  Scenario: Spaces-only task titles are rejected and can be corrected
    Given a fresh browser has no saved tasks
    When the visitor submits a task title containing only spaces
    Then no task is added
    And the form says Enter a task title.
    And the invalid task title field is focused
    When the visitor corrects the title to Renew parking permit and adds it
    Then the validation feedback is cleared
    And Renew parking permit appears as Open
    And the totals show 1 open and 0 done

  @FEAT-001 @FAC-003
  Scenario: Mark done changes only the chosen open task
    Given the saved list has two open tasks
    When the visitor marks Send invoice done
    Then Send invoice remains visible as Done
    And Send invoice uses the completed title treatment
    And Send invoice offers Reopen
    And Prepare weekly plan remains Open
    And the totals show 1 open and 1 done

  @FEAT-001 @FAC-003
  Scenario: Reopen restores only the chosen completed task
    Given the saved list has one done task and one open task
    When the visitor reopens Renew parking permit
    Then Renew parking permit remains visible as Open
    And Renew parking permit keeps the same title
    And Renew parking permit offers Mark done
    And Send invoice remains Open
    And the totals show 2 open and 0 done

  @FEAT-001 @FAC-004
  Scenario: Saved tasks survive refresh and a browser restart
    Given a fresh browser has no saved tasks
    When the visitor adds Send invoice
    And the visitor adds Prepare weekly plan
    And the visitor marks Send invoice done
    And the visitor refreshes the page
    Then Send invoice appears as Done
    And Prepare weekly plan appears as Open
    And the totals show 1 open and 1 done
    When the visitor fully closes and reopens the browser with the same profile and origin
    Then Send invoice still appears as Done
    And Prepare weekly plan still appears as Open
    And the totals still show 1 open and 1 done

  @FEAT-001 @FAC-004
  Scenario: Reopened tasks stay reopened after refresh and restart
    Given the saved list has one done task and one open task
    When the visitor reopens Renew parking permit
    And the visitor refreshes the page
    Then Renew parking permit appears as Open
    And Send invoice appears as Open
    And the totals show 2 open and 0 done
    When the visitor fully closes and reopens the browser with the same profile and origin
    Then Renew parking permit still appears as Open
    And Send invoice still appears as Open
    And the totals still show 2 open and 0 done

  @FEAT-001 @FAC-005
  Scenario: Failed add keeps the list and saved record unchanged
    Given the saved list has one open task
    And the browser cannot save changes
    When the visitor enters Send invoice and adds it
    Then the form says the task was not saved
    And the typed title Send invoice remains in the field
    And no Send invoice row appears
    And Prepare weekly plan remains Open
    And the totals show 1 open and 0 done
    And the saved list is unchanged

  @FEAT-001 @FAC-005
  Scenario: Add can be retried after saving recovers
    Given an earlier add of Send invoice was not saved
    When the browser can save changes again
    And the visitor retries adding Send invoice
    Then Send invoice appears once as Open
    And Prepare weekly plan remains Open
    And the totals show 2 open and 0 done
    And the saved list contains Send invoice once

  @FEAT-001 @FAC-006
  Scenario: Failed completion leaves an open task unchanged
    Given the saved list has two open tasks
    And the browser cannot save changes
    When the visitor marks Send invoice done
    Then the list says the change was not saved and Send invoice is still open
    And Send invoice remains Open
    And Send invoice still offers Mark done
    And Prepare weekly plan remains Open
    And the totals show 2 open and 0 done
    And the saved list is unchanged

  @FEAT-001 @FAC-006
  Scenario: Failed reopening leaves a done task unchanged
    Given the saved list has one done task and one open task
    And the browser cannot save changes
    When the visitor reopens Renew parking permit
    Then the list says the change was not saved and Renew parking permit is still done
    And Renew parking permit remains Done
    And Renew parking permit still offers Reopen
    And Send invoice remains Open
    And the totals show 1 open and 1 done
    And the saved list is unchanged

  @FEAT-001 @FAC-007
  Scenario: Unreadable storage disables changes until reload recovery
    Given the saved list cannot be read
    When the visitor opens the to-do list
    Then a load error is shown instead of No tasks yet
    And adding tasks is disabled
    And changing tasks is disabled
    And the saved list is untouched
    When the browser can read valid saved tasks again
    And the visitor reloads the saved tasks
    Then Send invoice appears as Open
    And Renew parking permit appears as Done
    And adding tasks is enabled

  @FEAT-001 @FAC-007
  Scenario: Invalid saved data disables changes until reload recovery
    Given the saved list contains invalid task data
    When the visitor opens the to-do list
    Then a load error is shown instead of No tasks yet
    And adding tasks is disabled
    And changing tasks is disabled
    And the saved list is untouched
    When valid saved tasks are available again
    And the visitor reloads the saved tasks
    Then Send invoice appears as Open
    And Renew parking permit appears as Done
    And adding tasks is enabled

  @FEAT-001 @FAC-008
  Scenario: Theme switching keeps pending input and saved tasks
    Given the saved list has one open task
    When the visitor enters Send invoice without adding it
    And the visitor switches to the dark theme
    Then the page uses the dark theme
    And the pending title Send invoice remains in the field
    And Prepare weekly plan remains Open
    When the visitor switches to the light theme
    Then the page uses the light theme
    And the pending title Send invoice remains in the field
    And Prepare weekly plan remains Open

  @FEAT-001 @FAC-008
  Scenario: Skip link moves keyboard focus to the task area
    Given the visitor opens the to-do list
    When the visitor follows the skip link from the keyboard
    Then focus moves to the main task area
    And the visitor remains on the to-do list page
