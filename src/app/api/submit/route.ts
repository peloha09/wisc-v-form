import { NextRequest, NextResponse } from "next/server";

// ============================================================
// Google Apps Script 배포 URL을 여기에 입력하세요.
// 또는 .env.local 파일에 GOOGLE_SCRIPT_URL을 설정하세요.
// ============================================================
const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL || "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 필수 필드 검증
    const requiredFields = ["childName", "birthDate", "gender", "parentName", "phone", "email"];
    for (const field of requiredFields) {
      if (!body[field] || !String(body[field]).trim()) {
        return NextResponse.json(
          { error: `${field} 항목이 누락되었습니다.` },
          { status: 400 }
        );
      }
    }

    // 이메일 형식 검증
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      return NextResponse.json(
        { error: "올바른 이메일 형식이 아닙니다." },
        { status: 400 }
      );
    }

    if (!GOOGLE_SCRIPT_URL) {
      console.error("GOOGLE_SCRIPT_URL이 설정되지 않았습니다.");
      return NextResponse.json(
        { error: "서버 설정 오류입니다. 관리자에게 문의해 주세요." },
        { status: 500 }
      );
    }

    // Google Apps Script로 데이터 전송
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        childName: body.childName,
        birthDate: body.birthDate,
        gender: body.gender,
        parentName: body.parentName,
        phone: body.phone,
        email: body.email,
      }),
    });

    if (!response.ok) {
      throw new Error(`Google Apps Script 응답 오류: ${response.status}`);
    }

    return NextResponse.json({ success: true, message: "신청이 완료되었습니다." });
  } catch (error) {
    console.error("폼 제출 오류:", error);
    return NextResponse.json(
      { error: "제출 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
