# Moodle Server Configuration for Backup API

This document explains what needs to be configured in your Moodle server (https://catalejodigital.com) to enable the backup functionality through the API.

## Required Moodle Configuration

### 1. Enable Web Services

**Path:** `Site administration > Advanced features`

- ✅ Enable "Enable web services"
- ✅ Enable "Enable REST protocol" 

### 2. Create Web Service User

**Path:** `Site administration > Users > Accounts > Add a new user`

Create a dedicated user for the API with these settings:
- **Username:** `api_backup_user` (or similar)
- **Email:** Valid email address
- **First name:** API
- **Last name:** Backup Service
- **City/town:** Your location
- **Country:** Your country

### 3. Create Web Service Role

**Path:** `Site administration > Users > Permissions > Define roles`

Create a new role with these capabilities:
- `webservice/rest:use` - Use REST web service
- `moodle/backup:backupcourse` - Backup courses
- `moodle/course:view` - View courses
- `moodle/course:viewhiddencourses` - View hidden courses
- `moodle/backup:configure` - Configure backup settings
- `moodle/restore:restorecourse` - Restore courses (if needed)
- `moodle/site:accessallgroups` - Access all groups
- `moodle/backup:downloadfile` - Download backup files

**Assign this role to the API user at the system level.**

### 4. Create External Service

**Path:** `Site administration > Server > Web services > External services`

Create a new service with:
- **Name:** `Course Backup API`
- **Short name:** `course_backup_api`
- **Enabled:** ✅ Yes
- **Authorized users only:** ✅ Yes

### 5. Add Web Service Functions

**Path:** `Site administration > Server > Web services > External services > Functions`

Add these functions to your service:
- `core_course_get_courses` - Get course list
- `core_course_get_courses_by_field` - Get courses by field
- `core_backup_get_async_backup_links_backup` - Get backup links (async)
- `core_backup_get_async_backup_progress` - Get backup progress
- `core_backup_submit_backup_plan` - Submit backup plan
- `core_webservice_get_site_info` - Get site information

### 6. Authorize User for Service

**Path:** `Site administration > Server > Web services > External services > Authorized users`

- Add your API user to the "Course Backup API" service

### 7. Create Security Token

**Path:** `Site administration > Server > Web services > Manage tokens`

Create a token for:
- **User:** Your API backup user
- **Service:** Course Backup API
- **Valid until:** Set appropriate expiration date
- **IP restriction:** Optional (recommended for security)

**Copy this token - you"ll need it for the MOODLE_TOKEN environment variable.**

### 8. Enable File System Repository (Optional)

**Path:** `Site administration > Plugins > Repositories > Manage repositories`

- Enable "File system" repository for easier backup file access

### 9. Configure Backup Settings

**Path:** `Site administration > Courses > Backups > General backup defaults`

Configure default backup settings:
- ✅ Include enrolled users
- ✅ Include user information  
- ✅ Include user files
- ✅ Include activities and resources
- ✅ Include blocks
- ✅ Include filters
- ✅ Include comments
- ✅ Include completion information
- ✅ Include logs
- ✅ Include grade histories

## Environment Variables Setup

After completing the Moodle configuration, set these environment variables on your server:

```bash
# Copy the example file
cp .env.example .env

# Edit the .env file with your values
MOODLE_BASE_URL=https://catalejodigital.com
MOODLE_TOKEN=your_generated_token_here
BACKUP_DIR=/home/leo/backups
PORT=3000
```

## Testing the Configuration

1. **Test basic connectivity:**
```bash
curl "https://catalejodigital.com/webservice/rest/server.php?wstoken=YOUR_TOKEN&wsfunction=core_webservice_get_site_info&moodlewsrestformat=json"
```

2. **Test course access:**
```bash
curl "https://catalejodigital.com/webservice/rest/server.php?wstoken=YOUR_TOKEN&wsfunction=core_course_get_courses&moodlewsrestformat=json"
```

3. **Test through your API:**
```bash
# Health check
curl http://localhost:3000/health

# Get course info
curl http://localhost:3000/course/123

# Create backup
curl -X POST http://localhost:3000/backup/123
```

## Security Recommendations

1. **IP Restrictions:** Limit token access to specific IP addresses
2. **Token Expiration:** Set reasonable expiration dates for tokens
3. **Minimal Permissions:** Only grant necessary capabilities to the API user
4. **Regular Monitoring:** Monitor API usage through Moodle logs
5. **HTTPS Only:** Ensure all communications use HTTPS
6. **Firewall Rules:** Restrict access to backup files directory

## Troubleshooting

### Common Issues:

1. **"Invalid token"** - Check token is correct and not expired
2. **"Access denied"** - Verify user has required capabilities
3. **"Function not available"** - Check function is added to the service
4. **"Course not found"** - Verify course ID exists and user has access

### Debug Mode:

Enable debug mode in Moodle for detailed error messages:
`Site administration > Development > Debugging`

## Backup File Access

Backup files are typically stored in:
- **Location:** `moodledata/temp/backup/`
- **Format:** `.mbz` files (Moodle backup format)
- **Retention:** Configure automatic cleanup in backup settings

The API will download and store backups in the configured `BACKUP_DIR` location.
