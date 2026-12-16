import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { deleteLead, listLeads } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { enquiries, subscribers } = await listLeads();
    return NextResponse.json({ ok: true, enquiries, subscribers });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not load leads.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const type = request.nextUrl.searchParams.get("type");
  const id = request.nextUrl.searchParams.get("id")?.trim();

  if ((type !== "enquiry" && type !== "subscriber") || !id) {
    return NextResponse.json({ ok: false, error: "Invalid delete request." }, { status: 400 });
  }

  try {
    await deleteLead(type, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not delete item.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
