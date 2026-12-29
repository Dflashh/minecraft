# 조합법 수첩 · Recipe Notes

[도감 열기](https://dflashh.github.io/minecraft/recipe-notes/)

마인크래프트 자바 에디션 26.4.1에서 기본으로 등록된 조합법 2,107개를 검색합니다. 제작대, 제련과 요리, 석재 절단, 대장장이 작업, 양조를 지원합니다. 모드와 사용자 데이터 팩, 거래 및 모루처럼 기본 조합법 레지스트리에 없는 작업은 제외합니다.

- 아이템 도감은 제작과 재료로 연결되는 1,547개 항목을 표시합니다. 효과와 형태가 다른 물약은 따로 셉니다.
- 재료로 쓸 수 있는 아이템 태그를 펼쳐서 만드는 법과 사용처를 서로 연결합니다. 장식, 염색, 수리, 복제처럼 재료에 따라 달라지는 조합은 예시와 조건을 제공합니다.
- 제작 목록은 선택한 재료와 제작 횟수별로 기본 투입 수량을 합산합니다. 연료, 선택 재료, 회수하는 용기와 원본은 정산하지 않습니다. 양조는 한 번에 한 병 기준입니다.
- 저장함과 제작 목록은 브라우저의 로컬 저장소에 남습니다. 링크 공유는 조합법과 아이템 상세 화면을 가리킵니다.

## 데이터와 검증

빌드 도구가 필요 없는 정적 페이지입니다. 이 폴더에서 `node test.cjs`로 개수와 참조를 확인할 수 있습니다. `data.js`의 items는 한국어 이름, 영어 이름, 아이콘 번호 순서입니다. recipes는 등록 ID, 유형, 결과, 수량, 재료 칸, 설명, 선택 재료, 시간(초), 경험치 순서입니다. 칸의 배열은 대체 가능한 재료들이며 빈 문자열은 빈칸입니다. items.webp는 40열 36행입니다.

[26.4.1 기본 조합법 및 재료 태그](https://github.com/misode/mcmeta/tree/26.4.1-data-json/data/minecraft), [레지스트리와 아이템 속성](https://github.com/misode/mcmeta/tree/26.4.1-summary), [언어, 모델 및 텍스처](https://github.com/misode/mcmeta/tree/26.4.1-assets/assets/minecraft)를 사용했습니다. 게임 그래픽의 권리는 Mojang 및 Microsoft에 있습니다.

일부 아이콘은 [Minecraft Wiki](https://minecraft.wiki/w/Item)의 Invicon 파일을 축소했습니다. [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/)과 개별 파일의 권리 표시를 따릅니다. 표지 그림은 AI로 제작했습니다. [갈무리11 Bold](https://galmuri.quiple.dev/)의 라이선스는 OFL.txt에 있습니다.

비공식 팬 도감입니다. Mojang 및 Microsoft가 승인하거나 제작한 사이트가 아닙니다.
