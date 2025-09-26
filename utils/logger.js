const fs = require('fs');
const path = require('path');
const moment = require('moment');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Log levels
const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG'
};

// Log storage for export functionality
let logEntries = [];

// Current log file path
let currentLogPath = null;

// Create a new log file with timestamp
function createNewLogFile() {
  const timestamp = moment().format('YYYY-MM-DD');
  currentLogPath = path.join(logsDir, `app-${timestamp}.log`);
  return currentLogPath;
}

// Initialize log file
createNewLogFile();

// Function to format log message
function formatLogMessage(level, message, metadata = {}) {
  const timestamp = moment().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    metadata,
    pid: process.pid
  };
  
  const logString = `${timestamp} [${level}] ${message} ${JSON.stringify(metadata)}\n`;
  return { logEntry, logString };
}

// Function to write log to file
function writeLogToFile(logString) {
  const today = moment().format('YYYY-MM-DD');
  const currentFileName = `app-${today}.log`;
  const newLogPath = path.join(logsDir, currentFileName);
  
  // Check if we need to create a new log file for today
  if (currentLogPath !== newLogPath) {
    currentLogPath = newLogPath;
  }
  
  fs.appendFileSync(currentLogPath, logString);
}

// Function to store log in memory for export
function storeLog(logEntry) {
  logEntries.push(logEntry);
  
  // Limit log entries to prevent memory overflow (keep last 1000 entries)
  if (logEntries.length > 1000) {
    logEntries = logEntries.slice(-1000);
  }
}

// Logging functions
const logger = {
  error: (message, metadata = {}) => {
    const { logEntry, logString } = formatLogMessage(LOG_LEVELS.ERROR, message, metadata);
    writeLogToFile(logString);
    storeLog(logEntry);
  },
  
  warn: (message, metadata = {}) => {
    const { logEntry, logString } = formatLogMessage(LOG_LEVELS.WARN, message, metadata);
    writeLogToFile(logString);
    storeLog(logEntry);
  },
  
  info: (message, metadata = {}) => {
    const { logEntry, logString } = formatLogMessage(LOG_LEVELS.INFO, message, metadata);
    writeLogToFile(logString);
    storeLog(logEntry);
  },
  
  debug: (message, metadata = {}) => {
    const { logEntry, logString } = formatLogMessage(LOG_LEVELS.DEBUG, message, metadata);
    writeLogToFile(logString);
    storeLog(logEntry);
  },
  
  // Export logs as an array
  getLogs: (limit = 100) => {
    return logEntries.slice(-limit);
  },
  
  // Export logs to a file
  exportLogsToFile: (filename, format = 'json') => {
    const exportPath = path.join(logsDir, filename);
    
    if (format === 'json') {
      fs.writeFileSync(exportPath, JSON.stringify(logEntries, null, 2));
    } else if (format === 'text') {
      const textLogs = logEntries.map(entry => 
        `${entry.timestamp} [${entry.level}] ${entry.message} ${JSON.stringify(entry.metadata)}`
      ).join('\n');
      fs.writeFileSync(exportPath, textLogs);
    } else if (format === 'csv') {
      const csvHeader = 'timestamp,level,message,metadata,pid\n';
      const csvLogs = logEntries.map(entry => 
        `"${entry.timestamp}","${entry.level}","${entry.message}","${JSON.stringify(entry.metadata)}","${entry.pid}"`
      ).join('\n');
      fs.writeFileSync(exportPath, csvHeader + csvLogs);
    }
    
    return exportPath;
  },
  
  // Get list of all log files
  getLogFiles: () => {
    const files = fs.readdirSync(logsDir);
    return files.filter(file => file.startsWith('app-') && file.endsWith('.log'));
  },
  
  // Clear in-memory logs
  clearLogs: () => {
    logEntries = [];
  },
  
  // Get logs for a specific date
  getLogsByDate: (date) => {
    const startOfDay = moment(date).startOf('day');
    const endOfDay = moment(date).endOf('day');
    
    return logEntries.filter(entry => {
      const entryTime = moment(entry.timestamp);
      return entryTime.isBetween(startOfDay, endOfDay, null, '[]');
    });
  }
};

module.exports = logger;