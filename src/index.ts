import express, { Request, Response } from "express";
import { config, validateConfig } from "./config";
import { MoodleService } from "./moodleService";

const app = express();
const port: number = config.port;

// Initialize Moodle service
let moodleService: MoodleService;

// Middleware for parsing JSON
app.use(express.json());

// Middleware for validating Moodle token (except for test endpoints)
app.use((req: Request, res: Response, next) => {
  if (req.path === "/test" || req.path === "/" || req.path === "/health") {
    return next();
  }
  
  try {
    validateConfig();
    if (!moodleService) {
      moodleService = new MoodleService();
    }
    next();
  } catch (error) {
    res.status(500).json({
      error: "Configuration error",
      message: error instanceof Error ? error.message : "Unknown error",
      hint: "Please set the MOODLE_TOKEN environment variable"
    });
  }
});

// Test endpoint
app.get("/test", (req: Request, res: Response): void => {
  res.send("Server Ok");
});

// Root endpoint
app.get("/", (req: Request, res: Response): void => {
  res.json({
    message: "Welcome to AWL Moodle Proxy API",
    version: "1.0.0",
    endpoints: {
      test: "/test",
      backup: "/backup/:courseId",
      "course-info": "/course/:courseId"
    },
    moodle: {
      baseUrl: config.moodle.baseUrl,
      tokenConfigured: !!config.moodle.token
    }
  });
});

// Get course information endpoint
app.get("/course/:courseId", async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = parseInt(req.params.courseId, 10);
    
    if (isNaN(courseId)) {
      res.status(400).json({
        error: "Invalid course ID",
        message: "Course ID must be a valid number"
      });
      return;
    }

    const courseInfo = await moodleService.getCourseInfo(courseId);
    
    res.json({
      success: true,
      courseId,
      data: courseInfo
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to get course information",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Backup course endpoint
app.post("/backup/:courseId", async (req: Request, res: Response): Promise<void> => {
  try {
    const courseId = parseInt(req.params.courseId, 10);
    
    if (isNaN(courseId)) {
      res.status(400).json({
        error: "Invalid course ID",
        message: "Course ID must be a valid number"
      });
      return;
    }

    console.log(`Received backup request for course ${courseId}`);
    
    // Start the backup process
    const backupPath = await moodleService.createFullBackup(courseId);
    
    res.json({
      success: true,
      message: "Course backup completed successfully",
      courseId,
      backupPath,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error("Backup error:", error);
    res.status(500).json({
      error: "Backup failed",
      message: error instanceof Error ? error.message : "Unknown error",
      courseId: req.params.courseId
    });
  }
});

// Backup status endpoint (for checking progress)
app.get("/backup/status/:backupId", async (req: Request, res: Response): Promise<void> => {
  try {
    const backupId = req.params.backupId;
    
    const progress = await moodleService.checkBackupProgress(backupId);
    
    res.json({
      success: true,
      backupId,
      progress
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to check backup status",
      message: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

// Health check endpoint
app.get("/health", (req: Request, res: Response): void => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    config: {
      moodleBaseUrl: config.moodle.baseUrl,
      tokenConfigured: !!config.moodle.token,
      backupDir: config.moodle.backupDir
    }
  });
});

// Start server
app.listen(port, (): void => {
  console.log(`Server running on port ${port}`);
  console.log(`Test endpoint available at: http://localhost:${port}/test`);
  console.log(`Backup endpoint available at: http://localhost:${port}/backup/:courseId`);
  console.log(`Moodle Base URL: ${config.moodle.baseUrl}`);
  console.log(`Token configured: ${!!config.moodle.token}`);
});

export default app;
