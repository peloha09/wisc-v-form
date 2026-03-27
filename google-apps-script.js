// ============================================================
// WISC-V 지능검사 신청 폼 - Google Apps Script
// ============================================================
// 사용법:
// 1. Google Spreadsheet를 새로 만드세요.
// 2. 확장 프로그램 > Apps Script를 클릭하세요.
// 3. 이 코드를 전체 복사하여 붙여넣으세요.
// 4. 아래 NOTIFICATION_EMAIL을 수정하세요.
// 5. 배포 > 새 배포 > 웹 앱 선택
//    - 실행 사용자: 본인
//    - 액세스 권한: 모든 사용자
// 6. 배포 후 나오는 URL을 .env.local의 GOOGLE_SCRIPT_URL에 입력하세요.
// ============================================================

// ==================== 설정 ====================
const NOTIFICATION_EMAIL = 'your-email@example.com'; // 알림 받을 이메일 주소
const EMAIL_SUBJECT = '[WISC-V 검사] 새로운 신청이 접수되었습니다';
// =============================================

/**
 * POST 요청 처리 - 폼 데이터를 스프레드시트에 저장하고 이메일 알림 발송
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    // 스프레드시트에 데이터 저장
    saveToSheet(data);

    // 이메일 알림 발송
    sendNotificationEmail(data);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', message: '신청이 완료되었습니다.' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * GET 요청 처리 (테스트용)
 */
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'WISC-V 신청 API가 정상 작동 중입니다.' }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 스프레드시트에 데이터 저장
 */
function saveToSheet(data) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  // 첫 번째 행이 비어있으면 헤더 추가
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      '접수일시',
      '아동 이름',
      '생년월일',
      '성별',
      '보호자 이름',
      '연락처',
      '이메일'
    ]);

    // 헤더 스타일 적용
    var headerRange = sheet.getRange(1, 1, 1, 7);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4a90d9');
    headerRange.setFontColor('white');
  }

  // 데이터 행 추가
  sheet.appendRow([
    new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
    data.childName || '',
    data.birthDate || '',
    data.gender || '',
    data.parentName || '',
    data.phone || '',
    data.email || ''
  ]);
}

/**
 * 이메일 알림 발송
 */
function sendNotificationEmail(data) {
  var body = '새로운 WISC-V 지능검사 신청이 접수되었습니다.\n\n'
    + '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'
    + '접수 정보\n'
    + '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n'
    + '- 아동 이름: ' + (data.childName || '-') + '\n'
    + '- 생년월일: ' + (data.birthDate || '-') + '\n'
    + '- 성별: ' + (data.gender || '-') + '\n'
    + '- 보호자 이름: ' + (data.parentName || '-') + '\n'
    + '- 연락처: ' + (data.phone || '-') + '\n'
    + '- 이메일: ' + (data.email || '-') + '\n\n'
    + '접수일시: ' + new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) + '\n\n'
    + '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'
    + 'Google Spreadsheet에서 전체 신청 목록을 확인하세요.\n';

  MailApp.sendEmail({
    to: NOTIFICATION_EMAIL,
    subject: EMAIL_SUBJECT,
    body: body
  });
}
