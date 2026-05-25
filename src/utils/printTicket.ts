import type { Ticket } from '../models/ticket';
import { STATUS_LABELS } from '../models/ticket';
import { ROLE_LABELS } from '../models/user';
import type { UserRole } from '../models/user';
import * as ticketService from '../services/ticketService';

export const printTicket = async (ticketInitial: Ticket) => {
  // เปิดหน้าต่างทันที (synchronous) เพื่อป้องกัน Pop-up blocker
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('กรุณาอนุญาตการเปิดหน้าต่างใหม่ (Pop-up) เพื่อพิมพ์ใบงาน');
    return;
  }

  // แสดงหน้าโหลดข้อมูลรอไว้ก่อน
  printWindow.document.write(`
    <html><head><title>กำลังเตรียมเอกสาร...</title></head>
    <body style="font-family: sans-serif; padding: 40px; text-align: center;">
      <h2 style="color: #666;">กำลังดึงข้อมูลใบแจ้งซ่อม กรุณารอสักครู่...</h2>
    </body></html>
  `);
  printWindow.document.close();

  try {
    // โหลดข้อมูล Ticket ฉบับเต็ม (เพื่อดึงประวัติ edits)
    const fullTicket = await ticketService.getTicketById(ticketInitial.id);
    const ticket = fullTicket || ticketInitial;

    const formatDate = (date: Date | string) => {
      const d = new Date(date);
      if (!d || isNaN(d.getTime())) return '-';
      return d.toLocaleDateString('th-TH', {
        day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    };

    const formatTimestamp = (iso: string) => {
      if (!iso) return '-';
      const d = new Date(iso);
      return d.toLocaleDateString('th-TH', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    };

    // ดึงเบอร์โทรศัพท์ที่ถูกต้องจากคีย์ที่มีความเป็นไปได้ทั้งหมด
    const activePhone = ticket.contact_phone || ticket.reporterPhone ||  '';

    const edits = ticket.edits || [];
    // ค้นหาประวัติการแก้ไขที่มีคำว่า "สรุปการแก้ไข" ล่าสุด
    const resolutionEdit = edits.slice().reverse().find(e => e.detail && e.detail.includes('สรุปการแก้ไข'));
    const resolutionText = resolutionEdit ? resolutionEdit.detail.replace('สรุปการแก้ไข:', '').trim() : '-';

    let htmlContent = '';

    if (ticket.department === 'technician') {
      const priorityText = ticket.priority === 'high' || ticket.priority === 'critical' ? 'ด่วน' : 'ปกติ';
      const roleText = (ticket.reporterRole ? ROLE_LABELS[ticket.reporterRole as UserRole] : null) || ticket.reporterDepartment || '-';
      
      htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>ใบแจ้งซ่อมทรัพย์สิน - ${ticket.id}</title>
            <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <style>
              /* ปรับลด Padding และ Line-height เพื่อควบคุมพื้นที่ให้อยู่ในหน้าเดียว */
              body { font-family: 'Sarabun', sans-serif; padding: 20px 40px; color: #333; line-height: 1.6; font-size: 14px; }
              .header-title { text-align: center; font-size: 20px; font-weight: bold; margin-bottom: 15px; }
              .doc-info { text-align: right; margin-bottom: 20px; }
              .doc-info div { margin-bottom: 4px; }
              .doc-no-val { display: inline-block; width: 150px; border-bottom: 1px dotted #333; text-align: left; padding-left: 10px; font-weight: normal; }
              
              .flex-row { display: flex; align-items: flex-end; margin-bottom: 12px; }
              .flex-grow { flex-grow: 1; border-bottom: 1px dotted #333; min-height: 20px; margin: 0 10px; position: relative; }
              .val-text { position: absolute; bottom: 0; left: 10px; }
              
              .section-title { font-weight: bold; margin-top: 18px; margin-bottom: 6px; }
              /* ลดความสูงช่องเส้นประจาก 30px เหลือ 24px เพื่อลดการกินหน้ากระดาษ */
              .dotted-line { border-bottom: 1px dotted #333; width: 100%; height: 24px; }
              .dotted-line-text { border-bottom: 1px dotted #333; width: 100%; min-height: 24px; position: relative; }
              
              /* ควบคุมส่วนท้ายให้กระชับและไม่แยกออกจากหน้าแรก */
              .footer { margin-top: 40px; display: flex; justify-content: flex-end; page-break-inside: avoid; }
              .signature-box { text-align: center; width: 250px; }
              
              @media print {
                @page { margin: 1.2cm 1.5cm; } /* บีบขอบบนล่างเพิ่มเล็กน้อยตอนพิมพ์จริง */
                body { padding: 0; }
                button { display: none; }
              }
            </style>
          </head>
          <body>
            <div class="header-title">ใบแจ้งซ่อมทรัพย์สิน</div>
            
            <div class="doc-info">
              <div><b>Docs.No</b> <span class="doc-no-val">${ticket.id}</span></div>
              <div><b>Date</b> <span class="doc-no-val">${formatDate(ticket.createdAt).split('เวลา')[0].trim()}</span></div>
            </div>
            
            <div class="flex-row">
              <div><b>ผู้แจ้งซ่อม</b></div>
              <div class="flex-grow" style="flex: 2;"><span class="val-text">${ticket.reporter}</span></div>
              <div><b>เบอร์โทร</b></div>
              <div class="flex-grow" style="flex: 1;"><span class="val-text">${activePhone }</span></div>
            </div>
            
            <div class="flex-row">
              <div><b>หน่วยงานที่แจ้งซ่อม</b></div>
              <div class="flex-grow"><span class="val-text">${roleText}</span></div>
            </div>
            
            <div class="flex-row">
              <div><b>รหัสทรัพย์สิน</b></div>
              <div class="flex-grow" style="flex: 1;"><span class="val-text">${ticket.asset_code || ''}</span></div>
              <div><b>ชื่อทรัพย์สิน</b></div>
              <div class="flex-grow" style="flex: 2;"><span class="val-text">${ticket.asset_name || ''}</span></div>
            </div>
            
            <div class="flex-row">
              <div><b>ยี่ห้อ</b></div>
              <div class="flex-grow" style="flex: 1;"><span class="val-text">${ticket.brand || ''}</span></div>
              <div><b>รุ่น/Model</b></div>
              <div class="flex-grow" style="flex: 1;"><span class="val-text">${ticket.model_name || ''}</span></div>
            </div>
            
            <div class="flex-row">
              <div><b>Serial No</b></div>
              <div class="flex-grow" style="flex: 1;"><span class="val-text">${ticket.serial_no || ''}</span></div>
              <div><b>วันที่รับ</b></div>
              <div class="flex-grow" style="flex: 1;"><span class="val-text">${ticket.received_date ? formatDate(ticket.received_date).split('เวลา')[0].trim() : ''}</span></div>
            </div>
            
            <div class="section-title">เหตุผลหรือความต้องการ</div>
            <div class="dotted-line-text"><span class="val-text">${ticket.title}</span></div>
            <div class="dotted-line"></div>
            <div class="dotted-line"></div>
            
            <div class="section-title">รายละเอียดการชำรุด</div>
            <div class="dotted-line-text"><span class="val-text">${ticket.description}</span></div>
            <div class="dotted-line"></div>
            <div class="dotted-line"></div>
            
            <div class="section-title">อุปกรณ์ที่ส่งมาด้วย</div>
            <div class="dotted-line-text"><span class="val-text">${ticket.accessories || ''}</span></div>
            <div class="dotted-line"></div>
            <div class="dotted-line"></div>
            
            <div class="flex-row" style="margin-top: 20px;">
              <div><b>สถานะความจำเป็น</b></div>
              <div class="flex-grow" style="flex: 1;"><span class="val-text">${priorityText}</span></div>
              <div><b>วันที่ต้องการใช้งาน</b></div>
              <div class="flex-grow" style="flex: 1;"><span class="val-text">${ticket.needed_date ? formatDate(ticket.needed_date).split('เวลา')[0].trim() : ''}</span></div>
            </div>
            
            <div class="footer">
              <div class="signature-box">
                <div style="display: flex; align-items: flex-end; margin-bottom: 12px;">
                  <div><b>ลงชื่อผู้นำส่ง</b></div>
                  <div style="flex-grow: 1; border-bottom: 1px dotted #333; margin-left: 10px;"></div>
                </div>
                <div style="margin-bottom: 12px;">
                  ( <span style="display: inline-block; width: 180px; border-bottom: 1px dotted #333; margin: 0 5px;"></span> )
                </div>
                <div>
                  <span style="display: inline-block; width: 150px; border-bottom: 1px dotted #333;"></span>
                </div>
              </div>
            </div>
            
            <script>
              setTimeout(function() { window.print(); }, 500);
            </script>
          </body>
        </html>
      `;
    } else {
      // แบบฟอร์มใบแจ้งซ่อมปกติ (สำหรับแผนก IT)
      htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>ใบแจ้งซ่อม / ใบสรุปการแก้ปัญหา - ${ticket.id}</title>
            <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <style>
              body { font-family: 'Sarabun', sans-serif; padding: 40px; color: #333; line-height: 1.6; font-size: 14px; }
              h1 { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 30px; font-size: 24px; }
              .section { margin-bottom: 20px; }
              .section-title { font-weight: bold; background-color: #f0f0f0; padding: 5px 10px; margin-bottom: 10px; border-radius: 4px; }
              .row { display: flex; margin-bottom: 5px; }
              .label { width: 160px; font-weight: bold; }
              .value { flex: 1; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
              th { background-color: #f9f9f9; }
              .footer { margin-top: 80px; text-align: center; display: flex; justify-content: space-around; }
              .signature-box { margin-top: 10px; width: 220px; border-top: 1px dotted #333; padding-top: 10px; }
              @media print {
                @page { margin: 1.5cm; }
                body { padding: 0; }
                button { display: none; }
              }
            </style>
          </head>
          <body>
            <h1>ใบสรุปการแจ้งซ่อมและแก้ไขปัญหา (Service Report)</h1>
            
            <div class="section">
              <div class="section-title">1. ข้อมูลทั่วไป (General Information)</div>
              <div class="row"><div class="label">เลขที่ใบแจ้งซ่อม:</div><div class="value">${ticket.id}</div></div>
              <div class="row"><div class="label">วันที่แจ้ง:</div><div class="value">${formatDate(ticket.createdAt)}</div></div>
              <div class="row"><div class="label">ผู้แจ้ง:</div><div class="value">${ticket.reporter} ${activePhone ? '(โทร: ' + activePhone + ')' : ''}</div></div>
              <div class="row"><div class="label">แผนกผู้แจ้ง:</div><div class="value">${(ticket.reporterRole ? ROLE_LABELS[ticket.reporterRole as UserRole] : null) || ticket.reporterDepartment || '-'}</div></div>
              <div class="row"><div class="label">สถานะปัจจุบัน:</div><div class="value">${STATUS_LABELS[ticket.status] || ticket.status}</div></div>
            </div>

            <div class="section">
              <div class="section-title">2. รายละเอียดปัญหา (Problem Description)</div>
              <div class="row"><div class="label">หัวข้อเรื่อง:</div><div class="value"><b>${ticket.title}</b></div></div>
              <div class="row"><div class="label">หมวดหมู่:</div><div class="value">${ticket.categoryName || '-'} / ${ticket.subCategoryName || '-'}</div></div>
              <div class="row"><div class="label">แผนกที่รับผิดชอบ:</div><div class="value">${ticket.department === 'it' ? 'เทคโนโลยีสารสนเทศ (IT)' : 'ช่างซ่อมบำรุง (Technician)'}</div></div>
              <div class="row"><div class="label">รายละเอียด:</div><div class="value">${ticket.description}</div></div>
            </div>

            <div class="section">
              <div class="section-title">3. ประวัติการแก้ไขปัญหา (Resolution History)</div>
              ${edits.length > 0 ? `
                <table>
                  <thead>
                    <tr>
                      <th width="20%">วัน-เวลา</th>
                      <th width="20%">ผู้ดำเนินการ</th>
                      <th width="60%">รายละเอียดการแก้ไข</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${edits.map(edit => `
                      <tr>
                        <td>${formatTimestamp(edit.created_at)}</td>
                        <td>${ticket.assignee || '-'}</td>
                        <td>${edit.detail}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : '<p style="margin-left: 10px; color: #666;">ยังไม่มีประวัติการแก้ไขเพิ่มเติม</p>'}
            </div>

            <div class="section">
              <div class="section-title">4. สรุปผลการดำเนินการ (Conclusion)</div>
              <div class="row"><div class="label">ผู้รับผิดชอบงาน:</div><div class="value"><b>${ticket.assignee || 'ยังไม่ระบุผู้รับผิดชอบ'}</b></div></div>
              <div class="row"><div class="label">สรุปการแก้ไขปัญหา:</div><div class="value"><b>${resolutionText}</b></div></div>
              <div class="row"><div class="label">อัปเดตข้อมูลล่าสุด:</div><div class="value">${formatDate(ticket.updatedAt)}</div></div>
            </div>

            <div class="footer">
              <div>
                <br><br><br>
                <div class="signature-box">( ${ticket.reporter || '........................................'} )<br>ผู้แจ้งซ่อม / ผู้ตรวจสอบ</div>
              </div>
              <div>
                <br><br><br>
                <div class="signature-box">( ${ticket.assignee || '........................................'} )<br>ผู้ดำเนินการ / ช่างเทคนิค</div>
              </div>
            </div>

            <script>
              setTimeout(function() {
                window.print();
              }, 500);
            </script>
          </body>
        </html>
      `;
    }

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  } catch (error) {
    printWindow.document.body.innerHTML = '<h2 style="color:red; text-align:center;">เกิดข้อผิดพลาดในการดึงข้อมูล กรุณาลองใหม่อีกครั้ง</h2>';
  }
};