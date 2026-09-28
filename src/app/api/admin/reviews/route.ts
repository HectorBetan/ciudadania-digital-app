import { endpoint, jsonBody } from "@/server/http";
import { authenticate } from "@/server/authorization";
import { saveOrRecalculateReview } from "@/server/reviews";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return endpoint(async () => saveOrRecalculateReview(await authenticate(request), await jsonBody(request)));
}
