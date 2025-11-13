import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

export interface Config {
  port: number;
  moodle: {
    baseUrl: string;
    token: string;
    backupDir: string;
  };
}

export const config: Config = {
  port: parseInt(process.env.PORT || "3000", 10),
  moodle: {
    baseUrl: process.env.MOODLE_BASE_URL || "https://catalejodigital.com",
    token: process.env.MOODLE_TOKEN || "",
    backupDir: process.env.BACKUP_DIR || "./backups"
  }
};

// Validate required environment variables
export function validateConfig(): void {
  if (!config.moodle.token) {
    throw new Error("MOODLE_TOKEN environment variable is required");
  }
}
