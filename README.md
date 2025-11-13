# AWL Moodle Proxy API

A Node.js API server built with TypeScript and Express for AWL Moodle Proxy functionality. This API provides endpoints to interact with Moodle courses and create backups.

## Features

- ✅ TypeScript with strict type checking
- ✅ Express.js REST API
- ✅ Moodle Web Services integration
- ✅ Course backup functionality
- ✅ Environment-based configuration
- ✅ Error handling and logging

## Setup

### Prerequisites
- Node.js (managed via nvm)
- Access to Moodle server with Web Services enabled
- Moodle API token (see MOODLE_SETUP.md)

### Installation

1. **Load Node.js environment:**
```bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
```

2. **Navigate to project directory:**
```bash
cd /home/leo/projects/awl-moodle-proxy
```

3. **Install dependencies:**
```bash
npm install
```

4. **Configure environment variables:**
```bash
cp .env.example .env
# Edit .env with your Moodle credentials
```

## Environment Configuration

Create a `.env` file with the following variables:

```env
MOODLE_BASE_URL=https://catalejodigital.com
MOODLE_TOKEN=your_moodle_webservice_token_here
BACKUP_DIR=./backups
PORT=3000
```

## Running the Server

### Development Mode (with TypeScript and hot reload):
```bash
npm run dev
# or
npm run dev:ts
```

### Build for Production:
```bash
npm run build
```

### Production Mode:
```bash
npm start
```

The server will start on port 3000 by default.

## API Endpoints

### GET /
Returns API information and available endpoints.

### GET /test
Returns "Server Ok" - used to test if the server is running properly.

### GET /health
Returns server health status and configuration information.

### GET /course/:courseId
Get information about a specific course.

**Example:**
```bash
curl http://localhost:3000/course/123
```

**Response:**
```json
{
  "success": true,
  "courseId": 123,
  "data": {
    "courses": [
      {
        "id": 123,
        "fullname": "Course Name",
        "shortname": "COURSE123",
        "categoryid": 1
      }
    ]
  }
}
```

### POST /backup/:courseId
Create a full backup of a Moodle course including:
- Course structure and content
- Activities and resources  
- Student enrollments
- Student progress and grades
- User files and submissions
- Comments and logs

**Example:**
```bash
curl -X POST http://localhost:3000/backup/123
```

**Response:**
```json
{
  "success": true,
  "message": "Course backup completed successfully",
  "courseId": 123,
  "backupPath": "/home/leo/projects/awl-moodle-proxy/backups/course_123_backup_2024-01-01T12-00-00-000Z.mbz",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### GET /backup/status/:backupId
Check the progress of a backup operation.

**Example:**
```bash
curl http://localhost:3000/backup/status/backup_123_1704110400000
```

## Scripts

- `npm run dev` - Start development server with nodemon and TypeScript
- `npm run dev:ts` - Start development server with ts-node directly  
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Start production server from compiled JavaScript
- `npm test` - Run tests (placeholder)

## Moodle Server Configuration

**⚠️ Important:** Your Moodle server must be properly configured to work with this API.

See [`MOODLE_SETUP.md`](./MOODLE_SETUP.md) for detailed instructions on:
- Enabling Web Services in Moodle
- Creating API users and roles
- Setting up security tokens
- Required Moodle functions and permissions

## Project Structure

```
awl-moodle-proxy/
├── src/
│   ├── index.ts           # Main TypeScript server file
│   ├── config.ts          # Configuration management
│   └── moodleService.ts   # Moodle API service
├── dist/                  # Compiled JavaScript (after build)
├── backups/              # Course backup files storage
├── node_modules/         # Dependencies
├── tsconfig.json         # TypeScript configuration
├── nodemon.json         # Nodemon configuration  
├── package.json         # Node.js dependencies and scripts
├── .env.example         # Environment variables template
├── MOODLE_SETUP.md      # Moodle server configuration guide
└── README.md           # This file
```

## Backup Process

The backup process includes:

1. **Validation:** Verify course exists and user has access
2. **Initiation:** Start backup process via Moodle Web Services
3. **Progress Tracking:** Monitor backup completion
4. **Download:** Retrieve completed backup file
5. **Storage:** Save backup to local filesystem

Backup files are stored in Moodle backup format (`.mbz`) which includes:
- Complete course structure
- All activities and resources
- Student data and progress
- Files and submissions
- Grades and feedback

## Error Handling

The API includes comprehensive error handling for:
- Invalid course IDs
- Missing Moodle tokens
- Network connectivity issues
- Moodle API errors
- File system errors

## Security Considerations

- Use HTTPS in production
- Restrict API access with firewall rules
- Set appropriate token expiration dates
- Monitor API usage and logs
- Limit backup file access permissions

## Troubleshooting

1. **"Configuration error"** - Check MOODLE_TOKEN is set
2. **"Course not found"** - Verify course ID exists
3. **"Access denied"** - Check Moodle user permissions
4. **Network errors** - Verify Moodle server connectivity

## License

ISC
