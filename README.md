# Issue Desk

품질 테스트에서 발견된 이슈를 엑셀로 정리하고 조회하는 대시보드입니다.

[데모 열기](https://whantjd03-source.github.io/testw/)

1. **이슈 목록**에서 ID, 요약, 모듈, 차량으로 검색하고 모듈, 중요도, 발생빈도, 테스트 유형으로 필터링합니다.
2. 이슈 **ID**는 원본 이슈 링크를 엽니다. **요약**은 Test Case ID와 설명이 포함된 상세 화면을 엽니다.
3. **등록자 통계**는 등록자별 이슈 건수를 집계합니다.

## 엑셀 가져오기

첫 화면에는 샘플이 표시됩니다. **엑셀 가져오기**에서 XLSX, XLSM 또는 UTF-8 CSV 파일을 선택하면 현재 탭의 데이터가 교체됩니다. 선택한 파일은 브라우저에서 처리되고 새로고침하면 샘플이 다시 표시됩니다.

| 헤더 | 표시 항목 |
| --- | --- |
| ID | 이슈 ID 및 원본 링크 |
| Name 또는 Summary | 요약 |
| Feature level 1 | 모듈 |
| Test Case ID | 테스트 케이스 ID |
| Test category | 테스트 유형 |
| Submitted by | 등록자 |
| affected version | 발생 버전 |
| Reproducibility | 발생빈도 |
| Severity | 중요도 |
| Variant_Vehicle_info | 차량 향지 |
| description | 설명 |

ID 셀의 하이퍼링크, URL 문자열 또는 별도 URL 열로 이슈 주소를 연결할 수 있습니다. 차량 향지는 `P33A\,P33B` 또는 쉼표로 구분합니다.

## 로컬에서 열기

저장소를 내려받아 `index.html`을 브라우저로 엽니다.
