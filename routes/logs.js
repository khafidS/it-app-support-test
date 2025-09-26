const express = require('express');
const router = express.Router();
const logger = require('../utils/logger');
const path = require('path');
const fs = require('fs');

// GET /logs - Get recent logs
router.get('/', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const logs = logger.getLogs(limit);
    
    res.json({
      success: true,
      count: logs.length,
      logs
    });
  } catch (error) {
    logger.error('Error retrieving logs', { error: error.message });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to retrieve logs' 
    });
  }
});

// GET /logs/export - Export logs to file
router.get('/export', (req, res) => {
  try {
    const format = req.query.format || 'json';
    const date = req.query.date || new Date().toISOString().split('T')[0]; // Today's date by default
    const filename = `exported-logs-${date}.${format === 'csv' ? 'csv' : format}`;
    
    // Validate format
    if (!['json', 'text', 'csv'].includes(format)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Format must be json, text, or csv' 
      });
    }
    
    const exportPath = logger.exportLogsToFile(filename, format);
    
    // Send the file as download
    res.download(exportPath, filename, (err) => {
      if (err) {
        logger.error('Error downloading log file', { error: err.message });
        res.status(500).json({ 
          success: false, 
          error: 'Failed to download log file' 
        });
      }
    });
  } catch (error) {
    logger.error('Error exporting logs', { error: error.message });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to export logs' 
    });
  }
});

// GET /logs/files - Get list of available log files
router.get('/files', (req, res) => {
  try {
    const logFiles = logger.getLogFiles();
    
    res.json({
      success: true,
      count: logFiles.length,
      files: logFiles
    });
  } catch (error) {
    logger.error('Error retrieving log files', { error: error.message });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to retrieve log files' 
    });
  }
});

// GET /logs/clear - Clear in-memory logs
router.post('/clear', (req, res) => {
  try {
    logger.clearLogs();
    
    res.json({
      success: true,
      message: 'In-memory logs cleared successfully'
    });
  } catch (error) {
    logger.error('Error clearing logs', { error: error.message });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to clear logs' 
    });
  }
});

// GET /logs/date/:date - Get logs for a specific date
router.get('/date/:date', (req, res) => {
  try {
    const date = req.params.date;
    
    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Date format must be YYYY-MM-DD' 
      });
    }
    
    const logs = logger.getLogsByDate(date);
    
    res.json({
      success: true,
      date,
      count: logs.length,
      logs
    });
  } catch (error) {
    logger.error('Error retrieving logs by date', { error: error.message, date: req.params.date });
    res.status(500).json({ 
      success: false, 
      error: 'Failed to retrieve logs by date' 
    });
  }
});

module.exports = router;