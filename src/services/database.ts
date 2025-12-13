import SQLite from 'react-native-sqlite-2';

const DB_NAME = 'blop.db';
let db: any = null;

// Initialize database and create tables
export const initDatabase = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        try {
            // Open database with a slight delay or retry logic is not strictly needed for sqlite-2,
            // but ensuring the object is valid is good.
            db = SQLite.openDatabase(DB_NAME, '1.0', 'Blop Database', 200000);

            if (!db) {
                console.error("Failed to open database");
                reject(new Error("Failed to open database"));
                return;
            }

            // Execute table creations in a sequence or single transaction. 
            // Splitting into individual executeSql calls within one transaction is standard.
            // However, wrapping in a try-catch and logging is key.
            db.transaction((tx: any) => {
                // Groups table
                tx.executeSql(
                    `CREATE TABLE IF NOT EXISTS groups (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            currencyCode TEXT NOT NULL,
            shareOnline INTEGER DEFAULT 0,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
            updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
          );`, [], null, (_: any, err: any) => console.error("Error creating groups:", err));

                // Members table
                tx.executeSql(
                    `CREATE TABLE IF NOT EXISTS members (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            groupId TEXT NOT NULL,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (groupId) REFERENCES groups(id) ON DELETE CASCADE
          );`, [], null, (_: any, err: any) => console.error("Error creating members:", err));

                // Expenses table
                tx.executeSql(
                    `CREATE TABLE IF NOT EXISTS expenses (
            id TEXT PRIMARY KEY,
            groupId TEXT NOT NULL,
            title TEXT NOT NULL,
            amount REAL NOT NULL,
            category TEXT NOT NULL,
            paidBy TEXT NOT NULL,
            paidAmounts TEXT NOT NULL,
            splitAmong TEXT NOT NULL,
            splitAmounts TEXT NOT NULL,
            splitEqually INTEGER DEFAULT 1,
            memberAmounts TEXT,
            createdAt TEXT NOT NULL,
            FOREIGN KEY (groupId) REFERENCES groups(id) ON DELETE CASCADE
          );`, [], null, (_: any, err: any) => console.error("Error creating expenses:", err));

                // Payments table
                tx.executeSql(
                    `CREATE TABLE IF NOT EXISTS payments (
            id TEXT PRIMARY KEY,
            groupId TEXT NOT NULL,
            amount REAL NOT NULL,
            fromMemberId TEXT NOT NULL,
            toMemberId TEXT NOT NULL,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (groupId) REFERENCES groups(id) ON DELETE CASCADE
          );`, [], null, (_: any, err: any) => console.error("Error creating payments:", err));

                // Sync metadata table
                tx.executeSql(
                    `CREATE TABLE IF NOT EXISTS sync_metadata (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            entityType TEXT NOT NULL,
            entityId TEXT NOT NULL,
            action TEXT NOT NULL,
            syncStatus TEXT DEFAULT 'PENDING',
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP
          );`, [], null, (_: any, err: any) => console.error("Error creating sync_metadata:", err));

            }, (error: any) => {
                console.error('Transaction error during init:', error);
                // Even if init fails partially, we might want to resolve or reject.
                // If it fails, the app usually shouldn't start.
                reject(error);
            }, () => {
                console.log('Database initialized successfully');
                resolve();
            });
        } catch (error) {
            console.error('Database initialization error:', error);
            reject(error);
        }
    });
};

// ==================== GROUPS ====================

export const insertGroup = (group: any): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `INSERT INTO groups (id, name, description, currencyCode, shareOnline, createdAt, updatedAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    group.id,
                    group.name,
                    group.description || null,
                    group.currencyCode,
                    group.shareOnline ? 1 : 0,
                    new Date().toISOString(),
                    new Date().toISOString()
                ],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const updateGroup = (group: any): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `UPDATE groups SET name = ?, description = ?, currencyCode = ?, updatedAt = ? WHERE id = ?`,
                [group.name, group.description || null, group.currencyCode, new Date().toISOString(), group.id],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const deleteGroup = (groupId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            // Delete group (cascade will handle members and expenses)
            tx.executeSql(
                `DELETE FROM groups WHERE id = ?`,
                [groupId],
                () => {
                    // Manually delete related data (SQLite on mobile may not support CASCADE)
                    tx.executeSql(`DELETE FROM members WHERE groupId = ?`, [groupId]);
                    tx.executeSql(`DELETE FROM expenses WHERE groupId = ?`, [groupId]);
                    tx.executeSql(`DELETE FROM payments WHERE groupId = ?`, [groupId]);
                    resolve();
                },
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const getAllGroups = (): Promise<any[]> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `SELECT * FROM groups ORDER BY createdAt DESC`,
                [],
                (_: any, results: any) => {
                    const groups = [];
                    for (let i = 0; i < results.rows.length; i++) {
                        const row = results.rows.item(i);
                        groups.push({
                            id: row.id,
                            name: row.name,
                            description: row.description,
                            currencyCode: row.currencyCode,
                            shareOnline: row.shareOnline === 1
                        });
                    }
                    resolve(groups);
                },
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const clearAllGroups = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(`DELETE FROM groups`, [], () => {
                tx.executeSql(`DELETE FROM members`, []);
                tx.executeSql(`DELETE FROM expenses`, []);
                tx.executeSql(`DELETE FROM payments`, []);
                resolve();
            }, (_: any, error: any) => reject(error));
        });
    });
};

// ==================== MEMBERS ====================

export const insertMember = (member: any): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `INSERT INTO members (id, name, groupId, createdAt) VALUES (?, ?, ?, ?)`,
                [member.id, member.name, member.groupId, new Date().toISOString()],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const updateMember = (member: any): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `UPDATE members SET name = ? WHERE id = ?`,
                [member.name, member.id],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const deleteMember = (memberId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `DELETE FROM members WHERE id = ?`,
                [memberId],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const getAllMembers = (): Promise<any[]> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `SELECT * FROM members ORDER BY createdAt ASC`,
                [],
                (_: any, results: any) => {
                    const members = [];
                    for (let i = 0; i < results.rows.length; i++) {
                        members.push(results.rows.item(i));
                    }
                    resolve(members);
                },
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const clearAllMembers = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(`DELETE FROM members`, [], () => resolve(), (_: any, error: any) => reject(error));
        });
    });
};

// ==================== EXPENSES ====================

export const insertExpense = (expense: any): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `INSERT INTO expenses (id, groupId, title, amount, category, paidBy, paidAmounts, splitAmong, splitAmounts, splitEqually, memberAmounts, createdAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    expense.id,
                    expense.groupId,
                    expense.title,
                    expense.amount,
                    expense.category,
                    JSON.stringify(expense.paidBy),
                    JSON.stringify(expense.paidAmounts),
                    JSON.stringify(expense.splitAmong),
                    JSON.stringify(expense.splitAmounts),
                    expense.splitEqually ? 1 : 0,
                    JSON.stringify(expense.memberAmounts || {}),
                    expense.createdAt
                ],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const updateExpense = (expense: any): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `UPDATE expenses SET 
                    title = ?, 
                    amount = ?, 
                    category = ?, 
                    paidBy = ?, 
                    paidAmounts = ?, 
                    splitAmong = ?, 
                    splitAmounts = ?, 
                    splitEqually = ?, 
                    memberAmounts = ? 
                WHERE id = ?`,
                [
                    expense.title,
                    expense.amount,
                    expense.category,
                    JSON.stringify(expense.paidBy),
                    JSON.stringify(expense.paidAmounts),
                    JSON.stringify(expense.splitAmong),
                    JSON.stringify(expense.splitAmounts),
                    expense.splitEqually ? 1 : 0,
                    JSON.stringify(expense.memberAmounts || {}),
                    expense.id
                ],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const deleteExpense = (expenseId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `DELETE FROM expenses WHERE id = ?`,
                [expenseId],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const getAllExpenses = (): Promise<any[]> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `SELECT * FROM expenses ORDER BY createdAt DESC`,
                [],
                (_: any, results: any) => {
                    const expenses = [];
                    for (let i = 0; i < results.rows.length; i++) {
                        const row = results.rows.item(i);
                        expenses.push({
                            id: row.id,
                            groupId: row.groupId,
                            title: row.title,
                            amount: row.amount,
                            category: row.category,
                            paidBy: JSON.parse(row.paidBy),
                            paidAmounts: JSON.parse(row.paidAmounts),
                            splitAmong: JSON.parse(row.splitAmong),
                            splitAmounts: JSON.parse(row.splitAmounts),
                            splitEqually: row.splitEqually === 1,
                            memberAmounts: JSON.parse(row.memberAmounts || '{}'),
                            createdAt: row.createdAt
                        });
                    }
                    resolve(expenses);
                },
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const clearAllExpenses = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(`DELETE FROM expenses`, [], () => resolve(), (_: any, error: any) => reject(error));
        });
    });
};

// ==================== PAYMENTS ====================

export const insertPayment = (payment: any): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `INSERT INTO payments (id, groupId, amount, fromMemberId, toMemberId, createdAt) 
         VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    payment.id,
                    payment.groupId,
                    payment.amount,
                    payment.fromMemberId,
                    payment.toMemberId,
                    new Date().toISOString()
                ],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const updatePayment = (payment: any): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `UPDATE payments SET 
                    amount = ?, 
                    fromMemberId = ?, 
                    toMemberId = ? 
                WHERE id = ?`,
                [
                    payment.amount,
                    payment.fromMemberId,
                    payment.toMemberId,
                    payment.id
                ],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const deletePayment = (paymentId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `DELETE FROM payments WHERE id = ?`,
                [paymentId],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const getAllPayments = (): Promise<any[]> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `SELECT * FROM payments ORDER BY createdAt DESC`,
                [],
                (_: any, results: any) => {
                    const payments = [];
                    for (let i = 0; i < results.rows.length; i++) {
                        payments.push(results.rows.item(i));
                    }
                    resolve(payments);
                },
                (_: any, error: any) => reject(error)
            );
        });
    });
};

export const clearAllPayments = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(`DELETE FROM payments`, [], () => resolve(), (_: any, error: any) => reject(error));
        });
    });
};

// ==================== SYNC METADATA ====================

/**
 * Mark an entity for sync to Supabase
 * @param entityType - Type of entity (group, member, expense, payment)
 * @param entityId - ID of the entity
 * @param action - Action performed (CREATE, UPDATE, DELETE)
 */
export const markForSync = (entityType: string, entityId: string, action: 'CREATE' | 'UPDATE' | 'DELETE'): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `INSERT INTO sync_metadata (entityType, entityId, action, syncStatus, createdAt) 
                 VALUES (?, ?, ?, 'PENDING', ?)`,
                [entityType, entityId, action, new Date().toISOString()],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

/**
 * Get all pending sync items
 */
export const getPendingSyncItems = (): Promise<any[]> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `SELECT * FROM sync_metadata WHERE syncStatus = 'PENDING' ORDER BY createdAt ASC`,
                [],
                (_: any, results: any) => {
                    const items = [];
                    for (let i = 0; i < results.rows.length; i++) {
                        items.push(results.rows.item(i));
                    }
                    resolve(items);
                },
                (_: any, error: any) => reject(error)
            );
        });
    });
};

/**
 * Mark sync item as completed
 */
export const markSyncCompleted = (id: number): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `UPDATE sync_metadata SET syncStatus = 'SYNCED' WHERE id = ?`,
                [id],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

/**
 * Mark sync item as failed
 */
export const markSyncFailed = (id: number, errorMessage?: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `UPDATE sync_metadata SET syncStatus = 'FAILED' WHERE id = ?`,
                [id],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

/**
 * Clear all synced items from metadata table
 */
export const clearSyncedItems = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `DELETE FROM sync_metadata WHERE syncStatus = 'SYNCED'`,
                [],
                () => resolve(),
                (_: any, error: any) => reject(error)
            );
        });
    });
};

/**
 * Get sync statistics
 */
export const getSyncStats = (): Promise<{ pending: number; synced: number; failed: number }> => {
    return new Promise((resolve, reject) => {
        db.transaction((tx: any) => {
            tx.executeSql(
                `SELECT 
                    SUM(CASE WHEN syncStatus = 'PENDING' THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN syncStatus = 'SYNCED' THEN 1 ELSE 0 END) as synced,
                    SUM(CASE WHEN syncStatus = 'FAILED' THEN 1 ELSE 0 END) as failed
                 FROM sync_metadata`,
                [],
                (_: any, results: any) => {
                    const row = results.rows.item(0);
                    resolve({
                        pending: row.pending || 0,
                        synced: row.synced || 0,
                        failed: row.failed || 0
                    });
                },
                (_: any, error: any) => reject(error)
            );
        });
    });
};

