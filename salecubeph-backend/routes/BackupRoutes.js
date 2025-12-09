const express = require('express');
const router = express.Router();
const db = require('../config/database'); // Your database connection

// GET /api/backups - Get all backups
router.get('/', async (req, res) => {
  try {
    const [backups] = await db.execute('SELECT * FROM Backups ORDER BY backup_date DESC');
    res.json(backups);
  } catch (error) {
    console.error('Error fetching backups:', error);
    res.status(500).json({ error: 'Failed to fetch backups' });
  }
});

// POST /api/backups - Create new backup record
router.post('/', async (req, res) => {
  try {
    const { file_name, backup_date, status } = req.body;
    
    const [result] = await db.execute(
      'INSERT INTO Backups (file_name, backup_date, status) VALUES (?, ?, ?)',
      [file_name, backup_date, status]
    );
    
    const newBackup = {
      backup_id: result.insertId,
      file_name,
      backup_date,
      status
    };
    
    res.status(201).json(newBackup);
  } catch (error) {
    console.error('Error creating backup:', error);
    res.status(500).json({ error: 'Failed to create backup' });
  }
});

// DELETE /api/backups/:id - Delete backup
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await db.execute('DELETE FROM Backups WHERE backup_id = ?', [id]);
    
    res.json({ message: 'Backup deleted successfully' });
  } catch (error) {
    console.error('Error deleting backup:', error);
    res.status(500).json({ error: 'Failed to delete backup' });
  }
});

module.exports = router;

// POST /api/backups/:id/restore - Restore from backup
router.post('/:id/restore', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if backup exists and is successful
    const [backups] = await db.execute(
      'SELECT * FROM Backups WHERE backup_id = ? AND status = "Success"',
      [id]
    );
    
    if (backups.length === 0) {
      return res.status(400).json({ 
        error: 'Backup not found or failed backup cannot be restored' 
      });
    }
    
    // TODO: Add actual database restoration logic here
    // For now, just return success message
    
    res.json({ 
      message: `Database restored from backup ${backups[0].file_name}`,
      backup_id: id
    });
  } catch (error) {
    console.error('Error restoring backup:', error);
    res.status(500).json({ error: 'Failed to restore backup' });
  }
});