import { executarCron } from "@/lib/retencao";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { status, corpo } = await executarCron(req.headers.get("authorization"));
  return Response.json(corpo, { status, headers: { "Cache-Control": "no-store" } });
}
