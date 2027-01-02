import { NextResponse } from "next/server";

interface NominatimAddress {
  house_number?: string;
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  city?: string;
  town?: string;
  village?: string;
  state_district?: string;
  county?: string;
  state?: string;
  postcode?: string;
}

interface NominatimResponse {
  address?: NominatimAddress;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return NextResponse.json(
      { error: "Valid latitude and longitude are required." },
      { status: 400 }
    );
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "SamagriPujaStore/1.0 (checkout-location-helper)",
        "Accept-Language": "en",
      },
      signal: AbortSignal.timeout(7000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Could not detect address from location." },
        { status: 502 }
      );
    }

    const data = (await res.json()) as NominatimResponse;
    const addr = data.address;
    if (!addr) {
      return NextResponse.json(
        { error: "No address found for this location." },
        { status: 404 }
      );
    }

    const streetParts = [
      addr.house_number,
      addr.road,
      addr.neighbourhood,
      addr.suburb,
    ].filter(Boolean);

    const postalCode = (addr.postcode ?? "").replace(/\D/g, "").slice(0, 6);
    const city =
      addr.city || addr.town || addr.village || addr.state_district || addr.county || "";

    return NextResponse.json({
      line1: streetParts.join(", "),
      city,
      state: addr.state ?? "",
      postalCode,
    });
  } catch {
    return NextResponse.json(
      { error: "Location lookup timed out. Please enter address manually." },
      { status: 504 }
    );
  }
}
