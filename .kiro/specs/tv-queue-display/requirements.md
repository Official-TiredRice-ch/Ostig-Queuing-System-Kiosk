# Requirements Document

## Introduction

The TV Queue Display app is an Android TV application that displays real-time queue information on a TV screen for customers in a service facility. The app connects to the existing backend queue management system and provides a large-screen, customer-facing display showing current queue status, called numbers, and waiting customers. The app includes text-to-speech announcements for accessibility and attention-getting purposes.

## Glossary

- **TV_Display_App**: The Android TV application that displays queue information
- **Backend_API**: The existing Node.js/Express backend server that manages queue data
- **Queue_Item**: A customer entry in the queue with service type, number, status, and priority
- **Service_Type**: The category of service requested (e.g., "Cashier", "Documents", "Inquiry")
- **Queue_Status**: The state of a queue item (waiting, serving, completed, held, forwarded)
- **Priority_Customer**: A customer with priority status in the queue
- **TTS_Engine**: Text-to-speech engine for audio announcements
- **Auto_Refresh**: Automatic periodic fetching of updated queue data from the backend
- **Currently_Serving**: Queue items with status "serving" that are being handled by tellers
- **Waiting_Queue**: Queue items with status "waiting" that are pending service

## Requirements

### Requirement 1: Display Queue Information

**User Story:** As a customer, I want to see the current queue status on a TV screen, so that I know which numbers are being served and how many people are waiting.

#### Acceptance Criteria

1. THE TV_Display_App SHALL display all Queue_Items with Queue_Status "serving" in a prominent "Currently Serving" section
2. THE TV_Display_App SHALL display all Queue_Items with Queue_Status "waiting" in a "Waiting" section
3. FOR EACH Queue_Item displayed, THE TV_Display_App SHALL show the Service_Type, service number, and priority indicator
4. THE TV_Display_App SHALL use large, readable fonts suitable for viewing from a distance of at least 3 meters
5. THE TV_Display_App SHALL organize Queue_Items by Service_Type for easy scanning

### Requirement 2: Real-Time Queue Updates

**User Story:** As a customer, I want the TV display to update automatically, so that I see the most current queue information without manual refresh.

#### Acceptance Criteria

1. THE TV_Display_App SHALL fetch queue data from Backend_API at intervals not exceeding 3 seconds
2. WHEN new Queue_Items are added to the queue, THE TV_Display_App SHALL display them within 3 seconds
3. WHEN a Queue_Item status changes from "waiting" to "serving", THE TV_Display_App SHALL update the display within 3 seconds
4. WHEN a Queue_Item is removed from the queue, THE TV_Display_App SHALL remove it from the display within 3 seconds
5. IF Backend_API is unreachable, THEN THE TV_Display_App SHALL display a connection error message and retry every 5 seconds

### Requirement 3: Audio Announcements

**User Story:** As a customer, I want to hear audio announcements when my number is called, so that I don't miss my turn even if I'm not watching the screen.

#### Acceptance Criteria

1. WHEN a Queue_Item status changes from "waiting" to "serving", THE TV_Display_App SHALL trigger an audio announcement via TTS_Engine
2. THE TTS_Engine SHALL announce the Service_Type and service number in a clear, audible voice
3. THE TV_Display_App SHALL queue multiple announcements and play them sequentially without overlap
4. WHERE audio is enabled, THE TV_Display_App SHALL play announcements at a volume level suitable for a public waiting area
5. THE TV_Display_App SHALL support disabling audio announcements via configuration

### Requirement 4: Backend API Integration

**User Story:** As a system administrator, I want the TV display to connect to the existing backend API, so that it shows the same queue data as the teller and admin applications.

#### Acceptance Criteria

1. THE TV_Display_App SHALL connect to Backend_API using the same endpoints as the teller-caller app
2. THE TV_Display_App SHALL fetch queue data from the GET /api/queue endpoint
3. THE TV_Display_App SHALL fetch currently serving data from the GET /api/serving endpoint
4. THE TV_Display_App SHALL support configurable Backend_API URL and port
5. THE TV_Display_App SHALL support automatic backend discovery on the local network
6. IF Backend_API returns an error, THEN THE TV_Display_App SHALL log the error and display a user-friendly error message

### Requirement 5: Android TV Platform Support

**User Story:** As a system administrator, I want to deploy the app on Android TV devices, so that I can use affordable, readily available hardware for queue displays.

#### Acceptance Criteria

1. THE TV_Display_App SHALL run on Android TV devices with Android 9.0 or higher
2. THE TV_Display_App SHALL be built using Expo framework with Android TV support
3. THE TV_Display_App SHALL support landscape orientation only
4. THE TV_Display_App SHALL support remote control navigation for configuration access
5. THE TV_Display_App SHALL optimize UI layout for TV screen resolutions (1920x1080 minimum)

### Requirement 6: Visual Priority Indicators

**User Story:** As a customer, I want to see which queue numbers have priority status, so that I understand the queue order.

#### Acceptance Criteria

1. WHEN a Queue_Item has priority "priority", THE TV_Display_App SHALL display a visual indicator (icon or badge)
2. THE TV_Display_App SHALL use a distinct color scheme for Priority_Customer entries
3. THE TV_Display_App SHALL display Priority_Customer entries before regular customers within the same Service_Type
4. THE visual indicator SHALL be clearly visible from a distance of at least 3 meters

### Requirement 7: Service Type Organization

**User Story:** As a customer, I want to see queue information organized by service type, so that I can quickly find my service category.

#### Acceptance Criteria

1. THE TV_Display_App SHALL group Queue_Items by Service_Type in the display
2. FOR EACH Service_Type, THE TV_Display_App SHALL display a section header with the service name
3. THE TV_Display_App SHALL show the count of Waiting_Queue items for each Service_Type
4. THE TV_Display_App SHALL display the most recently served number for each Service_Type
5. WHERE no Queue_Items exist for a Service_Type, THE TV_Display_App SHALL hide that service section

### Requirement 8: Configuration Management

**User Story:** As a system administrator, I want to configure the TV display settings, so that I can customize it for different locations and network environments.

#### Acceptance Criteria

1. THE TV_Display_App SHALL provide a configuration screen accessible via remote control
2. THE TV_Display_App SHALL allow configuration of Backend_API URL and port
3. THE TV_Display_App SHALL allow configuration of Auto_Refresh interval (1-10 seconds)
4. THE TV_Display_App SHALL allow enabling/disabling TTS_Engine announcements
5. THE TV_Display_App SHALL persist configuration settings locally on the device
6. THE TV_Display_App SHALL validate Backend_API connectivity before saving configuration

### Requirement 9: Error Handling and Resilience

**User Story:** As a system administrator, I want the TV display to handle network issues gracefully, so that it continues to function reliably in production.

#### Acceptance Criteria

1. IF Backend_API connection fails, THEN THE TV_Display_App SHALL display the last known queue state with a "Connecting..." indicator
2. IF Backend_API connection fails for more than 30 seconds, THEN THE TV_Display_App SHALL display a prominent error message
3. WHEN Backend_API connection is restored, THE TV_Display_App SHALL automatically resume normal operation
4. IF TTS_Engine fails, THEN THE TV_Display_App SHALL log the error and continue displaying visual information
5. THE TV_Display_App SHALL log all errors to device console for troubleshooting

### Requirement 10: Performance and Resource Management

**User Story:** As a system administrator, I want the TV display to run efficiently, so that it can operate continuously without performance degradation.

#### Acceptance Criteria

1. THE TV_Display_App SHALL maintain smooth UI rendering at 30 frames per second or higher
2. THE TV_Display_App SHALL limit memory usage to prevent crashes during extended operation
3. THE TV_Display_App SHALL handle up to 100 Queue_Items without performance degradation
4. THE TV_Display_App SHALL clean up resources properly to prevent memory leaks
5. THE TV_Display_App SHALL remain responsive during Auto_Refresh operations
