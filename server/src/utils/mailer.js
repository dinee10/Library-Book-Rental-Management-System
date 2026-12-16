import nodemailer from 'nodemailer';

let transporter;

function getTransporter() {
  if (!transporter) {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      throw new Error('SMTP is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS in server/.env');
    }
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

const fmtDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
const money = (n) => `${process.env.CURRENCY || 'LKR'} ${Number(n).toFixed(2)}`;

export async function sendRentalConfirmation(user, order) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td>${i.title}</td><td>${i.format}</td><td align="center">${i.quantity}</td><td align="right">${money(i.feePerBook * i.quantity)}</td></tr>`
    )
    .join('');

  const html = `
    <h2>Rental confirmation</h2>
    <p>Hi ${user.name}, your rental was successful.</p>
    <p><b>Order ID:</b> ${order._id}<br>
       <b>Rental date:</b> ${fmtDate(order.orderDate)}<br>
       <b>Due date:</b> ${fmtDate(order.dueDate)}</p>
    <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse">
      <tr><th>Book</th><th>Format</th><th>Qty</th><th>Fee</th></tr>${rows}
      <tr><td colspan="3" align="right"><b>Total rental fee</b></td><td align="right"><b>${money(order.totalFee)}</b></td></tr>
    </table>
    <p>Please return the books on or before the due date. Thank you!</p>`;

  const text =
    `Rental confirmation\n\nOrder ID: ${order._id}\nRental date: ${fmtDate(order.orderDate)}\nDue date: ${fmtDate(order.dueDate)}\n\n` +
    order.items.map((i) => `- ${i.title} (${i.format}) x${i.quantity} = ${money(i.feePerBook * i.quantity)}`).join('\n') +
    `\n\nTotal rental fee: ${money(order.totalFee)}`;

  const info = await getTransporter().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: user.email,
    subject: `Rental confirmation - Order ${order._id}`,
    text,
    html,
  });

  console.log('Email sent. Accepted:', info.accepted, 'Rejected:', info.rejected);
  return;
}