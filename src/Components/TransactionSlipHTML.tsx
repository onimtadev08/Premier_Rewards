import React from 'react';
import { ThousandSeparator } from '../utilitis/utilities.ts';

interface TransactionSlipHTMLProps {
  transactionData: any;
  screenType: number;
  memberID: string;
  memberImg: string;
  membername: string;
  transactionId: string;
  children?: (htmlContent: string) => React.ReactNode;
}

class TransactionSlipHTML extends React.Component<TransactionSlipHTMLProps> {
  getTransactionType = () => {
    switch (this.props.screenType) {
      case 1:
        return 'Chip Buying';
      case 2:
        return 'Online Transaction';
      case 3:
        return 'LKRc Withdrawal';
      default:
        return 'Chip Buying';
    }
  };

  generateHTMLContent = (): string => {
    const currentDate = new Date().toLocaleString();
    const transactionType = this.getTransactionType();

    // Extract base64 string from MemberImg (remove the data:image/png;base64, prefix if it exists)
    const base64Image = this.props.memberImg?.startsWith(
      'data:image/png;base64,',
    )
      ? this.props.memberImg.split(',')[1]
      : this.props.memberImg || '';

    return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Transaction Slip</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        margin: 0;
        padding: 20px;
        background-color:#dedfd1;
        line-height: 1.4;
      }
      .container {
        background-color: white;
        padding: 30px;
        border-radius: 10px;
        box-shadow: 0 0 10px rgba(0,0,0,0.1);
        max-width: 600px;
        margin: 0 auto;
      }
      .header {
        text-align: center;
        border-bottom: 2px solid #333;
        padding-bottom: 20px;
        margin-bottom: 30px;
      }
      .logo-container {
        margin-bottom: 15px;
      }
      .logo {
        width: 120px;
        height: 120px;
        object-fit: contain;
        border-radius: 8px;
        border: 2px solid #ddd;
        padding: 10px;
        background-color: #f9f9f9;
      }
      .title {
        font-size: 24px;
        font-weight: bold;
        color: #333;
        margin-bottom: 10px;
      }
      .subtitle {
        font-size: 18px;
        color: #666;
        margin-bottom: 5px;
      }
      .mid {
        font-size: 16px;
        color: #333;
        font-weight: bold;
        margin-bottom: 10px;
      }
      .info-section {
        margin: 20px 0;
      }
      .info-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 15px;
        padding: 8px 0;
        border-bottom: 1px dotted #ccc;
      }
      .label {
  text-align: center;
        font-weight: bold;
        color: #333;
        flex: 1;
      }
           .Alabel {
      justify-content: center;
      text-align: center;
        font-weight: bold;
        font-size: 20px;
        color: #333;
        flex: 1;
      }
      .value {
        color: #666;
        flex: 1;
       text-align: center;
        word-break: break-word;
      }
          .Avalue {
        color: #666;
        flex: 1;
        text-align: center;
        word-break: break-word;
      }
      .amount {
        text-align: center;
        font-size: 28px;
        font-weight: bold;
        color: #2e7d32;
      }
      .footer {
        margin-top: 30px;
        padding-top: 20px;
        border-top: 2px solid #333;
        text-align: center;
        color: #666;
        font-size: 12px;
      }
      .status {
        background-color: #4caf50;
        color: white;
        padding: 8px 16px;
        border-radius: 20px;
        display: inline-block;
        margin: 10px 0;
        font-weight: bold;
      }
      @media (max-width: 600px) {
        .container {
          margin: 10px;
          padding: 20px;
        }
        .info-row {
          flex-direction: column;
          gap: 5px;
        }
        .value {
          text-align: center;
          font-weight: bold;
        }
        .logo {
          width: 100px;
          height: 100px;
        }
      }
      @media print {
        body {
          background-color: white;
        }
        .container {
          box-shadow: none;
          border: 1px solid #ddd;
        }
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <div class="title">  Premier Rewards Transaction Slip </div>
        <div class="subtitle">${transactionType}</div>
        <div class="logo-container">
          <img src="data:image/png;base64,${base64Image}" alt="Company Logo" class="logo" onerror="this.style.display='none'" />
        </div>
         <div class="mid">Member Name: ${this.props.membername}</div>
        <div class="mid">Member ID: ${this.props.memberID}</div>
      
      </div>
     
      <div class="info-section">
       <div class="info-row">
          <span class="label">Transaction ID:</span>
          <span class="value">${this.props.transactionId}</span>
        </div>
        <div class="info-row">
          <span class="label">Transaction Type:</span>
          <span class="value">${transactionType}</span>
        </div>
         
        <div class="info-row">
          <span class="Alabel Amount">Amount:</span>
          <span class="Avalue amount">LKRc ${ThousandSeparator(
            this.props.transactionData?.ReturnAmount || '0',
          )}.00</span>
        </div>
       
        <div class="info-row">
          <span class="label">Date & Time:</span>
          <span class="value">${currentDate}</span>
        </div>

     
      
      <div class="footer">
        <p><strong>This is a computer generated slip and does not require a signature.</strong></p>
        <p>Thank you for using our services!</p>
        <p style="margin-top: 15px; font-size: 10px;">Generated on: ${currentDate}</p>
      </div>
    </div>
  </body>
  </html>
`;
  };

  render() {
    const htmlContent = this.generateHTMLContent();

    if (this.props.children) {
      return this.props.children(htmlContent);
    }

    return null;
  }
}

export default TransactionSlipHTML;
