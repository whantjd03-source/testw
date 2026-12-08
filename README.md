# Issue Desk

품질 테스트에서 발견된 이슈를 엑셀로 정리하고 조회하는 대시보드입니다.

[데모 열기](https://whantjd03-source.github.io/testw/)

1. **이슈 목록**에서 ID, 요약, 모듈, 차량으로 검색하고 모듈, 중요도, 발생빈도, 테스트 유형으로 필터링합니다.
2. 이슈 **ID**는 원본 이슈 링크를 엽니다. **요약**은 Test Case ID와 설명이 포함된 상세 화면을 엽니다.
3. **등록자 통계**는 등록자별 이슈 건수를 집계합니다.

## 이슈 파일 자동으로 읽기

1. 내려받은 폴더에서 `python server.py`를 실행합니다. Python 3이 필요하며 별도 패키지 설치는 필요 없습니다.
2. `server.py` 옆의 `issue-data` 폴더에 XLSX, XLSM 또는 UTF-8 CSV 파일을 넣습니다. 폴더가 없으면 첫 실행 시 생성됩니다.
3. 브라우저에서 `http://127.0.0.1:3000/`을 엽니다. 가장 최근에 수정된 파일을 자동으로 읽고, 화면을 켜 둔 동안 새 파일이나 변경 내용을 5초 간격으로 확인합니다.

`issue-data` 폴더는 Git에서 제외됩니다. 기본 실행 주소는 같은 컴퓨터에서만 열 수 있습니다. GitHub Pages는 정적 데모를 제공하며, 자동으로 읽으려면 엑셀 폴더에 접근할 수 있는 컴퓨터에서 Python 서버를 실행해야 합니다. 정적 데모에서는 **파일 열기**로 엑셀 하나를 브라우저에서 볼 수 있습니다.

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
