"use client";

import { useState } from "react";

interface FormData {
  childName: string;
  birthDate: string;
  gender: string;
  parentName: string;
  phone: string;
  email: string;
}

interface FormErrors {
  childName?: string;
  birthDate?: string;
  gender?: string;
  parentName?: string;
  phone?: string;
  email?: string;
}

export default function Home() {
  const [formData, setFormData] = useState<FormData>({
    childName: "",
    birthDate: "",
    gender: "",
    parentName: "",
    phone: "",
    email: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  function validate(): FormErrors {
    const newErrors: FormErrors = {};
    if (!formData.childName.trim()) newErrors.childName = "아동 이름을 입력해 주세요.";
    if (!formData.birthDate) newErrors.birthDate = "생년월일을 선택해 주세요.";
    if (!formData.gender) newErrors.gender = "성별을 선택해 주세요.";
    if (!formData.parentName.trim()) newErrors.parentName = "보호자 이름을 입력해 주세요.";
    if (!formData.phone.trim() || !/^[\d\-\s]{9,}$/.test(formData.phone.trim()))
      newErrors.phone = "올바른 전화번호를 입력해 주세요.";
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim()))
      newErrors.email = "올바른 이메일 주소를 입력해 주세요.";
    return newErrors;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("서버 오류");
      setIsSubmitted(true);
    } catch {
      alert("제출 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex-1">
      {/* 헤더 */}
      <header className="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800 text-white text-center py-16 px-5">
        <h1 className="text-3xl md:text-4xl font-bold mb-3">WISC-V 아동 지능검사</h1>
        <p className="text-lg opacity-90 max-w-xl mx-auto">
          우리 아이의 인지 능력을 정확하게 파악하고, 맞춤형 교육의 첫걸음을 시작하세요.
        </p>
      </header>

      <div className="max-w-3xl mx-auto px-5">
        {/* 소개 섹션 */}
        <section className="bg-white rounded-xl p-8 md:p-10 -mt-8 relative shadow-lg mb-8">
          <h2 className="text-2xl font-bold text-blue-700 mb-5 pb-3 border-b-2 border-blue-100">
            WISC-V 검사란?
          </h2>
          <p className="text-gray-600 mb-4 leading-relaxed">
            WISC-V(Wechsler Intelligence Scale for Children-Fifth Edition)는
            만 6세~16세 아동 및 청소년의 인지 능력을 종합적으로 평가하는
            세계적으로 가장 널리 사용되는 개인 지능검사입니다.
          </p>

          <ul className="space-y-3 my-6">
            {[
              "언어이해, 시공간, 유동추론, 작업기억, 처리속도 등 5개 주요 지표 평가",
              "전문 임상심리사가 1:1로 진행하는 개별 검사",
              "검사 결과에 따른 상세 해석 보고서 제공",
              "아동의 강점과 약점을 파악하여 맞춤 교육 방향 제시",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-gray-700">
                <span className="text-blue-500 font-bold text-lg mt-0.5 shrink-0">&#10003;</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg my-6">
            <p><strong className="text-blue-700">검사 대상:</strong> 만 6세 ~ 16세 아동 및 청소년</p>
            <p><strong className="text-blue-700">검사 시간:</strong> 약 60~90분 (개인차 있음)</p>
            <p><strong className="text-blue-700">검사 장소:</strong> 추후 개별 안내</p>
          </div>

          <p className="text-gray-600">
            아래 신청서를 작성해 주시면, 담당자가 확인 후 개별 연락드리겠습니다.
          </p>
        </section>

        {/* 폼 섹션 */}
        <section className="bg-white rounded-xl p-8 md:p-10 shadow-lg mb-10">
          <h2 className="text-2xl font-bold text-blue-700 mb-1">검사 신청서</h2>
          <p className="text-gray-400 text-sm mb-8">* 표시는 필수 입력 항목입니다.</p>

          {!isSubmitted ? (
            <form onSubmit={handleSubmit} noValidate>
              {/* 아동 이름 */}
              <FormField label="아동 이름" required error={errors.childName}>
                <input
                  type="text"
                  name="childName"
                  value={formData.childName}
                  onChange={handleChange}
                  placeholder="아동의 이름을 입력하세요"
                  className={inputClass(errors.childName)}
                />
              </FormField>

              {/* 생년월일 + 성별 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField label="생년월일" required error={errors.birthDate}>
                  <input
                    type="date"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleChange}
                    className={inputClass(errors.birthDate)}
                  />
                </FormField>

                <FormField label="성별" required error={errors.gender}>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={inputClass(errors.gender)}
                  >
                    <option value="">선택하세요</option>
                    <option value="남">남</option>
                    <option value="여">여</option>
                  </select>
                </FormField>
              </div>

              {/* 보호자 이름 */}
              <FormField label="보호자 이름" required error={errors.parentName}>
                <input
                  type="text"
                  name="parentName"
                  value={formData.parentName}
                  onChange={handleChange}
                  placeholder="보호자의 이름을 입력하세요"
                  className={inputClass(errors.parentName)}
                />
              </FormField>

              {/* 연락처 */}
              <FormField label="연락처 (전화번호)" required error={errors.phone}>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="010-0000-0000"
                  className={inputClass(errors.phone)}
                />
              </FormField>

              {/* 이메일 */}
              <FormField label="이메일" required error={errors.email}>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  className={inputClass(errors.email)}
                />
              </FormField>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-4 py-4 bg-gradient-to-r from-blue-500 to-blue-700 text-white text-lg font-semibold rounded-lg
                  hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200
                  disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    제출 중...
                  </span>
                ) : (
                  "신청하기"
                )}
              </button>
            </form>
          ) : (
            <div className="text-center py-12" style={{ animation: "fadeIn 0.5s ease" }}>
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white text-4xl">
                &#10003;
              </div>
              <h3 className="text-2xl font-bold text-green-600 mb-3">신청이 완료되었습니다!</h3>
              <p className="text-gray-500 text-lg">
                접수해 주셔서 감사합니다.<br />
                담당자가 확인 후 빠른 시일 내에 연락드리겠습니다.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* 푸터 */}
      <footer className="text-center py-8 text-gray-400 text-sm mt-auto">
        &copy; 2026 WISC-V 지능검사 안내. All rights reserved.
      </footer>
    </main>
  );
}

function FormField({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      <label className="block font-semibold text-sm text-gray-700 mb-2">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
    </div>
  );
}

function inputClass(error?: string) {
  return `w-full px-4 py-3 border-2 rounded-lg text-base transition-colors duration-200 bg-gray-50 outline-none
    focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15
    ${error ? "border-red-400" : "border-gray-200"}`;
}
