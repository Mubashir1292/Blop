import { Alert } from 'react-native';
// import RNHTMLtoPDF from 'react-native-html-to-pdf';
import { generatePDF } from 'react-native-html-to-pdf';

// Type definitions
interface Group {
  id: string;
  name: string;
  currency: string;
  currencySymbol?: string;
}

interface Member {
  id: string;
  name: string;
  groupId: string;
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  date: string;
  paidBy: string;
  groupId: string;
  splitAmong: string[];
}

interface AppData {
  groups: Group[];
  members: Member[];
  expenses: Expense[];
}

/**
 * Generates HTML content for the PDF report
 */
const generateHTML = (data: AppData): string => {
  const { groups, members, expenses } = data;

  // Calculate total expenses
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Generate sections for each group
  const groupSections = groups.map(group => {
    const groupMembers = members.filter(m => m.groupId === group.id);
    const groupExpenses = expenses.filter(e => e.groupId === group.id);
    const groupTotal = groupExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Create member list HTML
    const memberList = groupMembers.length > 0
      ? groupMembers.map(m => `<li>${m.name}</li>`).join('')
      : '<li class="no-data">No members</li>';

    // Sort expenses by date (newest first)
    const sortedExpenses = [...groupExpenses].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    // Create expense rows HTML
    const expenseRows = sortedExpenses.map(exp => {
      const paidByMember = groupMembers.find(m => m.id === exp.paidBy);
      const splitCount = exp.splitAmong.length;

      return `
        <tr>
          <td>${new Date(exp.date).toLocaleDateString()}</td>
          <td>${exp.description}</td>
          <td>${paidByMember?.name || 'Unknown'}</td>
          <td class="amount">${group.currencySymbol || group.currency} ${exp.amount.toFixed(2)}</td>
          <td class="split-info">${splitCount} ${splitCount === 1 ? 'person' : 'people'}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="group-section">
        <div class="group-header">
          <h2 class="group-title">${group.name}</h2>
          <div class="group-total">Total: ${group.currencySymbol || group.currency} ${groupTotal.toFixed(2)}</div>
        </div>
        
        <div class="members-section">
          <h3>👥 Members (${groupMembers.length})</h3>
          <ul class="member-list">${memberList}</ul>
        </div>

        <div class="expenses-section">
          <h3>💰 Expenses (${groupExpenses.length})</h3>
          ${groupExpenses.length > 0 ? `
            <table class="expense-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Paid By</th>
                  <th>Amount</th>
                  <th>Split</th>
                </tr>
              </thead>
              <tbody>
                ${expenseRows}
              </tbody>
            </table>
          ` : '<p class="no-data">No expenses recorded</p>'}
        </div>
      </div>
      ${groups.indexOf(group) < groups.length - 1 ? '<hr class="group-divider" />' : ''}
    `;
  }).join('');

  // Generate complete HTML document
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Helvetica Neue', Arial, sans-serif;
            padding: 30px;
            color: #1F2937;
            background-color: #fff;
            line-height: 1.6;
          }
          
          /* Header Styles */
          .header {
            text-align: center;
            margin-bottom: 40px;
            padding-bottom: 20px;
            border-bottom: 3px solid #8B5CF6;
          }
          
          h1 {
            color: #8B5CF6;
            font-size: 32px;
            margin-bottom: 10px;
            font-weight: bold;
          }
          
          .tagline {
            color: #6B7280;
            font-size: 14px;
            font-style: italic;
          }
          
          .summary {
            background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%);
            color: white;
            padding: 20px;
            border-radius: 12px;
            margin-bottom: 30px;
            text-align: center;
          }
          
          .summary-title {
            font-size: 16px;
            margin-bottom: 15px;
            opacity: 0.9;
          }
          
          .summary-stats {
            display: flex;
            justify-content: space-around;
            flex-wrap: wrap;
            gap: 15px;
          }
          
          .stat-box {
            background: rgba(255, 255, 255, 0.2);
            padding: 10px 20px;
            border-radius: 8px;
            min-width: 120px;
          }
          
          .stat-value {
            font-size: 24px;
            font-weight: bold;
            display: block;
          }
          
          .stat-label {
            font-size: 12px;
            opacity: 0.9;
            display: block;
            margin-top: 5px;
          }
          
          /* Group Section Styles */
          .group-section {
            margin-bottom: 40px;
            page-break-inside: avoid;
          }
          
          .group-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #E5E7EB;
          }
          
          .group-title {
            color: #8B5CF6;
            font-size: 24px;
            font-weight: bold;
          }
          
          .group-total {
            background: #F3E8FF;
            color: #7C3AED;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 14px;
          }
          
          h3 {
            font-size: 16px;
            color: #374151;
            margin-top: 20px;
            margin-bottom: 12px;
          }
          
          /* Members Section */
          .members-section {
            margin-bottom: 25px;
          }
          
          .member-list {
            list-style: none;
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
          }
          
          .member-list li {
            background: #F3F4F6;
            padding: 6px 14px;
            border-radius: 16px;
            font-size: 13px;
            color: #4B5563;
            border: 1px solid #E5E7EB;
          }
          
          /* Expenses Section */
          .expenses-section {
            margin-top: 25px;
          }
          
          .expense-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            font-size: 13px;
          }
          
          .expense-table th,
          .expense-table td {
            padding: 10px;
            text-align: left;
            border-bottom: 1px solid #E5E7EB;
          }
          
          .expense-table th {
            background-color: #F9FAFB;
            font-weight: 600;
            color: #6B7280;
            text-transform: uppercase;
            font-size: 11px;
            letter-spacing: 0.5px;
          }
          
          .expense-table tbody tr:hover {
            background-color: #F9FAFB;
          }
          
          .expense-table td.amount {
            font-family: 'Courier New', monospace;
            font-weight: bold;
            color: #059669;
          }
          
          .expense-table td.split-info {
            color: #6B7280;
            font-size: 12px;
          }
          
          .no-data {
            color: #9CA3AF;
            font-style: italic;
            padding: 15px;
            text-align: center;
          }
          
          /* Divider */
          .group-divider {
            border: 0;
            border-top: 2px dashed #D1D5DB;
            margin: 40px 0;
          }
          
          /* Footer */
          .footer {
            margin-top: 60px;
            padding-top: 20px;
            border-top: 1px solid #E5E7EB;
            text-align: center;
            color: #9CA3AF;
            font-size: 11px;
          }
          
          .footer-brand {
            font-weight: bold;
            color: #8B5CF6;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📊 Blop Expense Report</h1>
          <p class="tagline">Split bills with friends</p>
        </div>
        
        <div class="summary">
          <div class="summary-title">Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</div>
          <div class="summary-stats">
            <div class="stat-box">
              <span class="stat-value">${groups.length}</span>
              <span class="stat-label">Groups</span>
            </div>
            <div class="stat-box">
              <span class="stat-value">${members.length}</span>
              <span class="stat-label">Members</span>
            </div>
            <div class="stat-box">
              <span class="stat-value">${expenses.length}</span>
              <span class="stat-label">Expenses</span>
            </div>
            <div class="stat-box">
              <span class="stat-value">$${totalExpenses.toFixed(2)}</span>
              <span class="stat-label">Total Amount</span>
            </div>
          </div>
        </div>
        
        ${groupSections}

        <div class="footer">
          <p>Generated by <span class="footer-brand">Blop</span> • Built with ❤️ From CorAxys</p>
          <p style="margin-top: 5px;">Version 1.0.0</p>
        </div>
      </body>
    </html>
  `;
};

/**
 * Main function to generate PDF from app data
 * @param data - Application data containing groups, members, and expenses
 * @returns Promise with the file path of the generated PDF
 */
export const generateExpenseReportPDF = async (data: AppData): Promise<string> => {
  try {
    // Validate data
    if (!data.groups || data.groups.length === 0) {
      throw new Error('No groups available to export');
    }

    // Generate HTML content
    const htmlContent = generateHTML(data);

    // Configure PDF options
    const options = {
      html: htmlContent,
      fileName: `BlopExpenseReport_${new Date().getTime()}`,
      base64: false,
      directory: 'Documents', // Save to Documents directory
    };

    // Generate PDF
    const result = await generatePDF(options);

    if (!result.filePath) {
      throw new Error('PDF generation failed - no file path returned');
    }

    console.log('PDF generated successfully:', result.filePath);
    return result.filePath;

  } catch (error: any) {
    console.error('Error generating PDF:', error);
    throw new Error(error?.message || 'Failed to generate PDF');
  }
};

/**
 * Helper function to format file size
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
};

/**
 * Helper function to get a user-friendly file path
 */
export const getUserFriendlyPath = (filePath: string): string => {
  // Extract just the filename and last directory
  const parts = filePath.split('/');
  if (parts.length > 2) {
    return `.../${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
  }
  return filePath;
};
