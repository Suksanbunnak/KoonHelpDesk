/**
 * ticketService.ts — ชั้นบริการข้อมูล (Service Layer) ของระบบตั๋วแจ้งปัญหา
 * อัปเดตใหม่เพื่อเชื่อมต่อกับ Backend API (MySQL) แทนการใช้ Mock data
 */

import type {
  Ticket, Comment, TicketFormData, TicketFilter,
  TicketDepartment, TicketEdit, CategoryItem, SubCategoryItem
} from '../models/ticket';

// ============================================================
// Helper: Map Backend Data to Frontend Ticket Model
// ============================================================
const mapTicketResponse = (t: any): Ticket => {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status as any,
    priority: t.priority as any,
    category: t.category_name || 'other', // fallback
    category_id: t.category_id,
    categoryName: t.category_name,
    sub_category_id: t.sub_category_id,
    subCategoryName: t.sub_category_name,
    createdAt: new Date(t.created_at || Date.now()),
    updatedAt: new Date(t.updated_at || Date.now()),
    assignee: t.assignee_id ? `${t.assignee_first_name || ''} ${t.assignee_last_name || ''}`.trim() : null,
    reporter: `${t.first_name || ''} ${t.last_name || ''}`.trim() || 'Unknown User',
    reporterPhone: t.reporter_phone,
    reporterDepartment: t.reporter_department_name,
    // [แก้ไขล่าสุด]: ดึงข้อมูล reporter_role เข้ามาเพื่อใช้อ้างอิงว่าเป็นเจ้าหน้าที่แผนกไหน (เช่น 'it')
    reporterRole: t.reporter_role,
    department: t.department_id === 1 ? 'it' : 'technician',
    department_id: t.department_id,
    comments: t.comments || [],
    edits: t.edits || [],

    // สำหรับใบแจ้งซ่อมช่าง
    asset_code: t.asset_code || undefined,
    asset_name: t.asset_name || undefined,
    brand: t.brand || undefined,
    model_name: t.model_name || undefined,
    serial_no: t.serial_no || undefined,
    received_date: t.received_date ? String(t.received_date) : undefined,
    accessories: t.accessories || undefined,
    needed_date: t.needed_date ? String(t.needed_date) : undefined,
    contact_phone: t.contact_phone || undefined,
  };
};

const host = window.location.hostname;
const BASE_URL = `http://${host}:3000/api/tickets`;

// ============================================================
// ดึงรายการเบอร์โทรจากตาราง telephone
// ============================================================
export const getTelephones = async (): Promise<{ id: number; telephone_num: string }[]> => {
  try {
    const resp = await fetch(`${BASE_URL}/telephones`);
    if (!resp.ok) throw new Error('Failed to fetch telephones');
    return await resp.json();
  } catch (error) {
    console.error('Error fetching telephones:', error);
    return [];
  }
};

// ============================================================
// ดึงหมวดหมู่และหมวดหมู่ย่อยทั้งหมด
// ============================================================
export const getCategories = async (): Promise<{
  categories: CategoryItem[];
  subCategories: SubCategoryItem[];
}> => {
  try {
    const res = await fetch(`${BASE_URL}/categories`);
    if (!res.ok) throw new Error('Failed to fetch categories');
    const data = await res.json();
    return {
      categories: data.categories || [],
      subCategories: data.subCategories || [],
    };
  } catch (error) {
    console.error('Error fetching categories:', error);
    return { categories: [], subCategories: [] };
  }
};

// ============================================================
// ดึงรายการตั๋วทั้งหมด พร้อมกรองตามเงื่อนไข
// ============================================================
export const getTickets = async (filter?: TicketFilter): Promise<Ticket[]> => {
  try {
    const params = new URLSearchParams();
    if (filter?.status && filter.status !== 'all') params.append('status', filter.status);
    if (filter?.priority && filter.priority !== 'all') params.append('priority', filter.priority);

    const res = await fetch(`${BASE_URL}?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch tickets');
    const data = await res.json();

    let result = data.map(mapTicketResponse);

    if (filter?.searchQuery) {
      const q = filter.searchQuery.toLowerCase();
      result = result.filter((t: Ticket) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    }

    return result.sort((a: any, b: any) =>
      b.createdAt.getTime() - a.createdAt.getTime()
    );
  } catch (error) {
    console.error('Error in getTickets:', error);
    return [];
  }
};

// ============================================================
// ดึงตั๋วเฉพาะแผนก
// ============================================================
export const getTicketsByDepartment = async (department: TicketDepartment, filter?: TicketFilter): Promise<Ticket[]> => {
  try {
    const deptId = department === 'it' ? 1 : 2;
    const params = new URLSearchParams({ department_id: deptId.toString() });
    if (filter?.status && filter.status !== 'all') params.append('status', filter.status);
    if (filter?.priority && filter.priority !== 'all') params.append('priority', filter.priority);

    const res = await fetch(`${BASE_URL}?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch tickets');
    const data = await res.json();

    let result = data.map(mapTicketResponse);

    if (filter?.searchQuery) {
      const q = filter.searchQuery.toLowerCase();
      result = result.filter((t: Ticket) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    }

    return result.sort((a: any, b: any) =>
      b.createdAt.getTime() - a.createdAt.getTime()
    );
  } catch (error) {
    console.error('Error in getTicketsByDepartment:', error);
    return [];
  }
};

// ============================================================
// ดึงตั๋วเฉพาะที่มอบหมายให้ผู้ใช้คนนั้น
// ============================================================
export const getTicketsByAssignee = async (assigneeName: string, filter?: TicketFilter): Promise<Ticket[]> => {
  try {
    // Current backend doesn't support assignee filter via query yet, so we filter locally
    const tickets = await getTickets(filter);
    return tickets.filter((t) => t.assignee === assigneeName);
  } catch (error) {
    console.error('Error in getTicketsByAssignee:', error);
    return [];
  }
};

// ============================================================
// ดึงตั๋วตามแผนกของผู้แจ้ง
// ============================================================
export const getTicketsByReporterDepartment = async (departmentName: string, filter?: TicketFilter): Promise<Ticket[]> => {
  try {
    const tickets = await getTickets(filter);
    return tickets.filter((t) => t.reporterDepartment === departmentName);
  } catch (error) {
    console.error('Error in getTicketsByReporterDepartment:', error);
    return [];
  }
};

// ============================================================
// ดึงตั๋วเฉพาะที่ผู้ใช้นั้นเป็นคนแจ้ง (ใช้ reporter_id ถ้ามี, ไม่ก็ชื่อ)
// ============================================================
export const getTicketsByReporter = async (reporterName: string, filter?: TicketFilter): Promise<Ticket[]> => {
  try {
    // Also filtering locally for now since reporter_id might be needed from user context
    const tickets = await getTickets(filter);
    return tickets.filter((t) => t.reporter === reporterName);
  } catch (error) {
    console.error('Error in getTicketsByReporter:', error);
    return [];
  }
};

// ============================================================
// ดึงข้อมูลตั๋วรายตัว (พร้อม edits)
// ============================================================
export const getTicketById = async (id: string): Promise<Ticket | null> => {
  try {
    const res = await fetch(`${BASE_URL}/${id}`);
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error('Failed to fetch ticket');
    }
    const data = await res.json();
    return mapTicketResponse(data);
  } catch (error) {
    console.error('Error in getTicketById:', error);
    return null;
  }
};

// ============================================================
// สร้างตั๋วใหม่
// ============================================================
export const createTicket = async (data: TicketFormData): Promise<Ticket> => {
  try {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: data.title,
        description: data.description,
        priority: data.priority,
        category_id: data.category_id,
        sub_category_id: data.sub_category_id,
        reporter_id: data.reporter_id,
        department_id: data.department_id,
        // เพิ่มฟิลด์ช่าง
        asset_code: data.asset_code,
        asset_name: data.asset_name,
        brand: data.brand,
        model_name: data.model_name,
        serial_no: data.serial_no,
        received_date: data.received_date,
        accessories: data.accessories,
        needed_date: data.needed_date,
        contact_phone: data.contact_phone,
      })
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      throw new Error(errorData?.message || 'Failed to create ticket');
    }

    const result = await res.json();

    // คืนค่าโครงสร้างที่ใกล้เคียงกับ Ticket เพื่อให้ UI นำไปโชว์ Toast ได้ทันทีโดยไม่ต้อง fetch ใหม่
    // ลดปัญหาการ throw error หาก backend ยังไม่พร้อมเสิร์ฟข้อมูลเต็ม
    return {
      id: result.id, // เลขที่สร้างจาก Backend (TK-XXX)
      title: data.title,
      description: data.description,
      status: 'open',
      priority: data.priority,
      category: data.category || 'other',
      category_id: data.category_id,
      sub_category_id: data.sub_category_id,
      createdAt: new Date(),
      updatedAt: new Date(),
      assignee: null,
      reporter: data.reporter,
      reporterPhone: data.phone,
      reporterDepartment: data.reporterDepartmentName,
      department: data.department,
      department_id: data.department_id,
      comments: [],
      edits: [],
    };
  } catch (error) {
    console.error('Error creating ticket:', error);
    throw error;
  }
};

// ============================================================
// เพิ่มประวัติการแก้ไขตั๋ว
// ============================================================
export const addTicketEdit = async (
  ticketId: string,
  userId: number,
  userName: string,
  detail: string
): Promise<TicketEdit | null> => {
  try {
    const res = await fetch(`${BASE_URL}/${ticketId}/edits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, detail })
    });
    if (!res.ok) throw new Error('Failed to add edit');

    // Return a local representation
    return {
      id: Date.now(),
      ticket_id: ticketId,
      user_id: userId,
      user_name: userName,
      detail,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error in addTicketEdit:', error);
    return null;
  }
};

// ============================================================
// อัปเดตตั๋ว (สถานะ, ผู้รับผิดชอบ)
// ============================================================
export const updateTicket = async (id: string, data: Partial<Ticket> & { assignee_id?: string | number }): Promise<Ticket | null> => {
  try {
    const payload: any = {};
    if (data.status) payload.status = data.status;
    if (data.assignee_id !== undefined) payload.assignee_id = data.assignee_id;

    if (Object.keys(payload).length === 0) return await getTicketById(id);

    const res = await fetch(`${BASE_URL}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error('Failed to update ticket');

    return await getTicketById(id);
  } catch (error) {
    console.error('Error in updateTicket:', error);
    return null;
  }
};

// ============================================================
// ลบตั๋ว (ยังไม่มีใน Backend - Mock คืน true)
// ============================================================
export const deleteTicket = async (id: string): Promise<boolean> => {
  try {
    const res = await fetch(`${BASE_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) return false;
    return true;
  } catch (error) {
    console.error('Error deleting ticket:', error);
    return false;
  }
};

// ============================================================
// เพิ่มความคิดเห็นในตั๋ว (ยังไม่มี Backend สำหรับ Comments - ใช้ Ticket Edits แทนชั่วคราว)
// ============================================================
export const addComment = async (ticketId: string, author: string, content: string): Promise<Comment | null> => {
  try {
    const res = await fetch(`${BASE_URL}/${ticketId}/edits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: 1, detail: `[Comment by ${author}]: ${content}` })
    });

    if (!res.ok) throw new Error('Failed to add comment via edits');
    return {
      id: `cm-${Date.now()}`,
      ticketId,
      author,
      content,
      createdAt: new Date(),
    };
  } catch (error) {
    console.error('Error in addComment:', error);
    return null;
  }
};

// ============================================================
// KPI Summary
// ============================================================
export interface KPISummary {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  completedTickets: number;
  avgResolutionHours: number;
}

export const getKPISummary = async (): Promise<KPISummary> => {
  try {
    const res = await fetch(`${BASE_URL}/kpi`);
    if (!res.ok) throw new Error('Failed to fetch KPI');
    const data = await res.json();
    return {
      totalTickets: data.total_tickets || 0,
      openTickets: data.open_tickets || 0,
      inProgressTickets: 0,
      completedTickets: data.completed_tickets || 0,
      avgResolutionHours: 18.5,
    };
  } catch (error) {
    console.error('Error in getKPISummary:', error);
    return {
      totalTickets: 0, openTickets: 0, inProgressTickets: 0, completedTickets: 0, avgResolutionHours: 0
    };
  }
};

// ============================================================
// AI Evaluation
// ============================================================
export interface AIEvaluation {
  analysis: string;
  recommendation: string;
  risk_level: string;
  trend: string;
}

export const getAIEvaluation = async (ticketId: string): Promise<AIEvaluation> => {
  try {
    const res = await fetch(`${BASE_URL}/${ticketId}/ai-eval`);
    if (!res.ok) throw new Error('Failed to fetch AI evaluation');
    return await res.json();
  } catch (error) {
    console.error('Error in AI evaluation:', error);
    return { analysis: '', recommendation: '', risk_level: '', trend: '' };
  }
};
