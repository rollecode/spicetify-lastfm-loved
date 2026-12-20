### 2.1.2: 2026-12-20

* Fix now playing heart position on Spotify 1.3.12

### 2.1.1: 2026-11-29

* Fix missing now playing heart on Spotify 1.3.8

### 2.1.0: 2026-10-17

* Read credentials from a config file
* Survive Spotify profile resets
* Sync loved tracks before play counts

### 2.0.4: 2026-10-02

* Nudge now playing heart down and left

### 2.0.3: 2026-09-10

* Fix unpadded config modal on Spotify 1.2.99

### 2.0.2: 2026-08-30

* Delay first sync until after Spotify starts

### 2.0.1: 2026-08-29

* Hide unloved hearts until row hover

### 2.0.0: 2026-08-29

* Show Last.fm play counts on track rows
* Sync whole library into local IndexedDB cache
* Drop per-row track.getInfo calls
* Rebuild row detection on role and aria attributes
* Fix hearts missing on Spotify 1.2.96
* Add one-click Last.fm connect, no manual md5
* Retry and skip failed sync pages
* Match badge size to Spotify text
* Add Loved and Your plays columns with headers
* Add loved heart to now playing bar
* Handle single-track Last.fm responses
* Center the heart and count under their headings
* Fix white button background in column headers
* Fix repaints stalling while window is hidden
* Read artist from play control on album pages
* Expose Spicetify.lastfmLoved for debugging

### 1.2.2: 2025-09-22

* Fix hearts not showing up with Spotify/Spicetify updates, avoid using obfuscated class names

### 1.2.1: 2025-07-09

* Fix compatibility with sort-play extension in all views
* Improve view detection using "Date added" column text instead of URL patterns
* Remove headers from album, artist, and daylist views while maintaining heart functionality
* Fix header misalignment issues in daylist views
* Remove excessive console logging for better performance

### 1.2.0: 2025-07-04

* Fix column positioning to work without sort-play extension dependency
* Improve CSS grid layout for proper 6-column playlist layout
* Fix Last.fm column appearing in correct position after Date added column
* Update aria-colcount attributes for better accessibility

### 1.1.1: 2025-07-03

* Add loved feature to Popular section in artist views
* Implement loved tracks feature to album views

### 1.1.0: 2025-07-03

* Add heart inside the now playing widget
* Add heart icon to side nav
* Fixes to loved actions not in sync
* Security fixes

### 1.0.0: 2025-07-02

* Add heart icon column to playlist views
* Add heart icon column to artist views
* Add Last.fm API integration for loved tracks status
* Add one-click love/unlove functionality
* Add configuration modal for Last.fm credentials
* Add real-time status updates with visual feedback
* Add automatic column injection via MutationObserver
* Add local storage for API credentials
* Add right-click context menu for configuration
