import { NextResponse } from "next/server";

interface IndiaPostResponse {
  Status: string;
  PostOffice: Array<{
    Name: string;
    District: string;
    State: string;
    Block?: string;
  }> | null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = (searchParams.get("code") ?? "").trim();

  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { error: "Enter a valid 6-digit PIN code." },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${code}`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "PIN code lookup service is temporarily unavailable." },
        { status: 502 }
      );
    }

    const payload = (await res.json()) as IndiaPostResponse[];
    const entry = payload?.[0];

    if (!entry || entry.Status !== "Success" || !entry.PostOffice?.length) {
      return NextResponse.json(
        { error: "PIN code not found. Please enter city and state manually." },
        { status: 404 }
      );
    }

    const first = entry.PostOffice[0];
    const areas = Array.from(
      new Set(entry.PostOffice.map((po) => po.Name).filter(Boolean))
    ).slice(0, 6);

    return NextResponse.json({
      postalCode: code,
      city: first.District || first.Block || first.Name,
      state: first.State,
      areas,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reach PIN lookup service. Enter city and state manually." },
      { status: 504 }
    );
  }
}
