/*
 * GHS 그림문자 퀴즈 데이터
 *
 * 분류·구분별 그림문자와 신호어:
 *   고용노동부고시 제2026-26호 「화학물질의 분류·표시 및 물질안전보건자료에 관한 기준」
 *   별표 2 「경고표지의 기재항목」 제1장 (ref 칸 = 별표 2의 절 번호)
 *   분류 이름은 별표 2의 절 제목 표기를 따른다.
 * 그림문자 코드(GHS01~GHS09)와 영문 기호 이름:
 *   UN GHS Rev.7 Annex 3, Table A3.4.1
 * 그림 이름(name):
 *   GHS05·GHS06·GHS07은 고시 표기, 나머지는 UN 영문 기호 이름을 우리말로 옮긴 것
 * meaning/detail:
 *   classes(고시 기준) 목록을 짧게 요약한 문구. 퀴즈 1의 보기로 쓴다.
 * shape:
 *   그림 모양 설명. 화면 낭독기용 대체 텍스트로 쓰며, 정답 낱말을 넣지 않는다.
 */
window.GHS_DATA = {
  sources: [
    {
      id: 'moel',
      short: '고용노동부고시 제2026-26호 별표 2',
      title: '화학물질의 분류·표시 및 물질안전보건자료에 관한 기준',
      meta: '고용노동부고시 제2026-26호 (2026.4.24. 시행), 별표 2 「경고표지의 기재항목」 제1장. 분류·구분별 그림문자와 신호어의 기준이에요.',
      url: 'https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000278320',
      note: '국가법령정보센터의 별표 2 원문과 대조했어요. 직전판 제2025-50호와 비교하면 그림문자·신호어는 같고, 흡인 유해성의 절 번호만 1.2.11에서 1.2.10으로 바뀌었어요. 오존층 유해성은 고시 원문에서도 수생환경 유해성과 같은 1.3.1 번호를 써요.',
    },
    {
      id: 'unghs',
      short: 'UN GHS Rev.7 Annex 3',
      title: 'UN GHS (세계조화시스템) Rev.7, Annex 3 Table A3.4.1',
      meta: '그림문자 코드 GHS01~GHS09와 영문 기호 이름(Exploding bomb 등)의 출처예요.',
      url: 'https://unece.org/DAM/trans/danger/publi/ghs/ghs_rev07/English/06e_annex3.pdf',
      note: '코드는 참조용이라 그림문자의 일부가 아니에요. 실제 경고표지나 SDS에는 코드를 쓰지 않아요(A3.4.1.3).',
    },
    {
      id: 'commons',
      short: 'Wikimedia Commons',
      title: '그림문자 이미지: Wikimedia Commons의 GHS pictogram SVG 9종',
      meta: '라이선스: 퍼블릭 도메인 (파일마다 Commons에서 확인).',
      url: 'https://commons.wikimedia.org/wiki/File:GHS-pictogram-skull.svg',
      note: '파일 이름: GHS-pictogram-explos, flamme, rondflam, bottle, acid, skull, exclam, silhouette, pollu (.svg)',
    },
  ],

  pictograms: [
    {
      code: 'GHS01',
      file: 'assets/pictograms/GHS01.svg',
      name: '폭발하는 폭탄',
      en: 'Exploding bomb',
      shape: '파편을 튀기며 터지는 폭탄',
      meaning: '폭발 위험',
      detail: '폭발성 물질, 자기반응성 물질·유기과산화물 일부',
      src: 'moel',
      classes: [
        '폭발성 물질 (불안정, 등급 1.1~1.4)',
        '자기반응성 물질 및 혼합물 형식 A·B',
        '유기과산화물 형식 A·B',
      ],
    },
    {
      code: 'GHS02',
      file: 'assets/pictograms/GHS02.svg',
      name: '불꽃',
      en: 'Flame',
      shape: '가로선 위에서 타오르는 불꽃',
      meaning: '불이 잘 붙음',
      detail: '인화성 가스·액체·고체, 자연발화성 물질 등',
      src: 'moel',
      classes: [
        '인화성 가스 구분 1, 자연발화성 가스',
        '에어로졸 구분 1·2',
        '인화성 액체 구분 1~3',
        '인화성 고체 구분 1·2',
        '자기반응성 물질 및 혼합물 형식 B~F',
        '자연발화성 액체·고체 구분 1',
        '자기발열성 물질 및 혼합물 구분 1·2',
        '물반응성 물질 및 혼합물 구분 1~3',
        '유기과산화물 형식 B~F',
      ],
    },
    {
      code: 'GHS03',
      file: 'assets/pictograms/GHS03.svg',
      name: '원 위의 불꽃',
      en: 'Flame over circle',
      shape: '동그라미 위에서 타오르는 불꽃',
      meaning: '다른 물질의 연소를 도움',
      detail: '산화성 가스·액체·고체',
      src: 'moel',
      classes: [
        '산화성 가스 구분 1',
        '산화성 액체 구분 1~3',
        '산화성 고체 구분 1~3',
      ],
    },
    {
      code: 'GHS04',
      file: 'assets/pictograms/GHS04.svg',
      name: '가스 실린더',
      en: 'Gas cylinder',
      shape: '비스듬히 누운 가스통',
      meaning: '압력이 걸린 가스',
      detail: '고압가스',
      src: 'moel',
      classes: ['고압가스 (압축가스, 액화가스, 냉동액화가스, 용해가스)'],
    },
    {
      code: 'GHS05',
      file: 'assets/pictograms/GHS05.svg',
      name: '부식성',
      en: 'Corrosion',
      shape: '시험관 두 개에서 떨어진 액체에 금속 막대와 손이 상한 모양',
      meaning: '부식',
      detail: '피부 부식, 심한 눈 손상, 금속 부식',
      src: 'moel',
      classes: [
        '금속부식성 물질 구분 1',
        '피부 부식성/피부 자극성 구분 1A·1B·1C',
        '심한 눈 손상성/눈 자극성 구분 1',
      ],
    },
    {
      code: 'GHS06',
      file: 'assets/pictograms/GHS06.svg',
      name: '해골과 Ⅹ자형 뼈',
      en: 'Skull and crossbones',
      shape: '해골과 엇갈린 뼈 두 개',
      meaning: '강한 급성 독성',
      detail: '급성 독성 구분 1~3: 치명적이거나 유독함',
      src: 'moel',
      classes: ['급성 독성 구분 1~3'],
    },
    {
      code: 'GHS07',
      file: 'assets/pictograms/GHS07.svg',
      name: '감탄부호(!)',
      en: 'Exclamation mark',
      shape: '느낌표',
      meaning: '자극·피부 과민 등',
      detail: '피부·눈 자극, 피부 과민성, 급성 독성 구분 4 등',
      src: 'moel',
      classes: [
        '급성 독성 구분 4',
        '피부 부식성/피부 자극성 구분 2',
        '심한 눈 손상성/눈 자극성 구분 2A',
        '피부 과민성 구분 1',
        '특정표적장기 독성 - 1회 노출 구분 3',
        '오존층 유해성 구분 1',
      ],
    },
    {
      code: 'GHS08',
      file: 'assets/pictograms/GHS08.svg',
      name: '건강 유해성',
      en: 'Health hazard',
      shape: '가슴에 별 모양이 있는 사람 상반신',
      meaning: '발암성·생식독성 등 건강 유해성',
      detail: '발암성, 생식세포 변이원성, 생식독성, 호흡기 과민성, 특정표적장기 독성, 흡인 유해성',
      src: 'moel',
      classes: [
        '호흡기 과민성 구분 1',
        '생식세포 변이원성 구분 1A·1B·2',
        '발암성 구분 1A·1B·2',
        '생식독성 구분 1A·1B·2',
        '특정표적장기 독성 - 1회 노출 구분 1·2',
        '특정표적장기 독성 - 반복 노출 구분 1·2',
        '흡인 유해성 구분 1·2',
      ],
    },
    {
      code: 'GHS09',
      file: 'assets/pictograms/GHS09.svg',
      name: '환경',
      en: 'Environment',
      shape: '잎이 없는 나무와 물가에 쓰러진 물고기',
      meaning: '물속 생물에 해로움',
      detail: '수생환경 유해성',
      src: 'moel',
      classes: ['수생환경 유해성 급성 구분 1, 만성 구분 1·2'],
    },
  ],

  /*
   * 퀴즈 2(분류 보고 그림 고르기)에 나오는 분류·구분.
   * 그림문자가 하나만 붙는 구분만 넣었다.
   * (그림문자가 없는 구분, 폭탄+불꽃 두 개가 붙는 자기반응성 물질 및 혼합물·유기과산화물 형식 B는 제외)
   * signal: '위험' | '경고' | '없음'
   */
  hazards: [
    // 물리적 위험성 (별표 2 1.1)
    { id: 'explos-11', group: '물리적 위험성', label: '폭발성 물질 등급 1.1', pictogram: 'GHS01', signal: '위험', src: 'moel', ref: '1.1.1' },
    { id: 'explos-14', group: '물리적 위험성', label: '폭발성 물질 등급 1.4', pictogram: 'GHS01', signal: '경고', src: 'moel', ref: '1.1.1', note: '같은 폭탄 그림이라도 등급 1.4는 신호어가 「경고」예요.' },
    { id: 'self-react-a', group: '물리적 위험성', label: '자기반응성 물질 및 혼합물 형식 A', pictogram: 'GHS01', signal: '위험', src: 'moel', ref: '1.1.8' },
    { id: 'org-perox-a', group: '물리적 위험성', label: '유기과산화물 형식 A', pictogram: 'GHS01', signal: '위험', src: 'moel', ref: '1.1.15', note: '형식 B는 폭탄과 불꽃 그림이 함께 붙어요.' },
    { id: 'flam-gas-1', group: '물리적 위험성', label: '인화성 가스 구분 1', pictogram: 'GHS02', signal: '위험', src: 'moel', ref: '1.1.2', note: '인화성 가스 구분 2는 그림문자 없이 신호어 「경고」만 붙어요.' },
    { id: 'aerosol-2', group: '물리적 위험성', label: '에어로졸 구분 2', pictogram: 'GHS02', signal: '경고', src: 'moel', ref: '1.1.3' },
    { id: 'flam-liq-1', group: '물리적 위험성', label: '인화성 액체 구분 1', pictogram: 'GHS02', signal: '위험', src: 'moel', ref: '1.1.6' },
    { id: 'flam-liq-3', group: '물리적 위험성', label: '인화성 액체 구분 3', pictogram: 'GHS02', signal: '경고', src: 'moel', ref: '1.1.6', note: '인화성 액체 구분 4는 그림문자 없이 신호어 「경고」만 붙어요.' },
    { id: 'flam-sol-1', group: '물리적 위험성', label: '인화성 고체 구분 1', pictogram: 'GHS02', signal: '위험', src: 'moel', ref: '1.1.7' },
    { id: 'pyro-liq-1', group: '물리적 위험성', label: '자연발화성 액체 구분 1', pictogram: 'GHS02', signal: '위험', src: 'moel', ref: '1.1.9' },
    { id: 'self-heat-2', group: '물리적 위험성', label: '자기발열성 물질 및 혼합물 구분 2', pictogram: 'GHS02', signal: '경고', src: 'moel', ref: '1.1.11' },
    { id: 'water-react-1', group: '물리적 위험성', label: '물반응성 물질 및 혼합물 구분 1', pictogram: 'GHS02', signal: '위험', src: 'moel', ref: '1.1.12' },
    { id: 'ox-gas-1', group: '물리적 위험성', label: '산화성 가스 구분 1', pictogram: 'GHS03', signal: '위험', src: 'moel', ref: '1.1.4' },
    { id: 'ox-liq-1', group: '물리적 위험성', label: '산화성 액체 구분 1', pictogram: 'GHS03', signal: '위험', src: 'moel', ref: '1.1.13' },
    { id: 'ox-liq-3', group: '물리적 위험성', label: '산화성 액체 구분 3', pictogram: 'GHS03', signal: '경고', src: 'moel', ref: '1.1.13' },
    { id: 'ox-sol-2', group: '물리적 위험성', label: '산화성 고체 구분 2', pictogram: 'GHS03', signal: '위험', src: 'moel', ref: '1.1.14' },
    { id: 'gas-comp', group: '물리적 위험성', label: '고압가스 (압축가스)', pictogram: 'GHS04', signal: '경고', src: 'moel', ref: '1.1.5' },
    { id: 'gas-liq', group: '물리적 위험성', label: '고압가스 (액화가스)', pictogram: 'GHS04', signal: '경고', src: 'moel', ref: '1.1.5' },
    { id: 'gas-refrig', group: '물리적 위험성', label: '고압가스 (냉동액화가스)', pictogram: 'GHS04', signal: '경고', src: 'moel', ref: '1.1.5' },
    { id: 'met-corr-1', group: '물리적 위험성', label: '금속부식성 물질 구분 1', pictogram: 'GHS05', signal: '경고', src: 'moel', ref: '1.1.16', note: '같은 부식성 그림이라도 금속부식성 물질은 신호어가 「경고」예요. 피부 부식성은 「위험」이에요.' },

    // 건강 유해성 (별표 2 1.2)
    { id: 'acute-1', group: '건강 유해성', label: '급성 독성 구분 1', pictogram: 'GHS06', signal: '위험', src: 'moel', ref: '1.2.1' },
    { id: 'acute-3', group: '건강 유해성', label: '급성 독성 구분 3', pictogram: 'GHS06', signal: '위험', src: 'moel', ref: '1.2.1' },
    { id: 'acute-4', group: '건강 유해성', label: '급성 독성 구분 4', pictogram: 'GHS07', signal: '경고', src: 'moel', ref: '1.2.1', note: '급성 독성은 구분 3까지 해골, 구분 4는 감탄부호(!)예요.' },
    { id: 'skin-corr-1b', group: '건강 유해성', label: '피부 부식성/피부 자극성 구분 1B', pictogram: 'GHS05', signal: '위험', src: 'moel', ref: '1.2.2' },
    { id: 'skin-irrit-2', group: '건강 유해성', label: '피부 부식성/피부 자극성 구분 2', pictogram: 'GHS07', signal: '경고', src: 'moel', ref: '1.2.2', note: '부식성과 피부 자극성이 함께 해당하면 부식성 그림만 표시해요(고시 제6조의2).' },
    { id: 'eye-dam-1', group: '건강 유해성', label: '심한 눈 손상성/눈 자극성 구분 1', pictogram: 'GHS05', signal: '위험', src: 'moel', ref: '1.2.3' },
    { id: 'eye-irrit-2a', group: '건강 유해성', label: '심한 눈 손상성/눈 자극성 구분 2A', pictogram: 'GHS07', signal: '경고', src: 'moel', ref: '1.2.3', note: '구분 2B는 그림문자 없이 신호어 「경고」만 붙어요.' },
    { id: 'resp-sens-1', group: '건강 유해성', label: '호흡기 과민성 구분 1', pictogram: 'GHS08', signal: '위험', src: 'moel', ref: '1.2.4' },
    { id: 'skin-sens-1', group: '건강 유해성', label: '피부 과민성 구분 1', pictogram: 'GHS07', signal: '경고', src: 'moel', ref: '1.2.4', note: '같은 과민성이라도 호흡기는 건강 유해성 그림, 피부는 감탄부호(!)예요.' },
    { id: 'muta-1b', group: '건강 유해성', label: '생식세포 변이원성 구분 1B', pictogram: 'GHS08', signal: '위험', src: 'moel', ref: '1.2.5' },
    { id: 'carc-1a', group: '건강 유해성', label: '발암성 구분 1A', pictogram: 'GHS08', signal: '위험', src: 'moel', ref: '1.2.6' },
    { id: 'carc-2', group: '건강 유해성', label: '발암성 구분 2', pictogram: 'GHS08', signal: '경고', src: 'moel', ref: '1.2.6' },
    { id: 'repr-1b', group: '건강 유해성', label: '생식독성 구분 1B', pictogram: 'GHS08', signal: '위험', src: 'moel', ref: '1.2.7' },
    { id: 'stot-se-1', group: '건강 유해성', label: '특정표적장기 독성 - 1회 노출 구분 1', pictogram: 'GHS08', signal: '위험', src: 'moel', ref: '1.2.8' },
    { id: 'stot-se-3', group: '건강 유해성', label: '특정표적장기 독성 - 1회 노출 구분 3', pictogram: 'GHS07', signal: '경고', src: 'moel', ref: '1.2.8', note: '구분 3은 호흡기 자극이나 마취 영향에 해당해요. 구분 1·2와 그림이 달라요.' },
    { id: 'stot-re-2', group: '건강 유해성', label: '특정표적장기 독성 - 반복 노출 구분 2', pictogram: 'GHS08', signal: '경고', src: 'moel', ref: '1.2.9' },
    { id: 'asp-1', group: '건강 유해성', label: '흡인 유해성 구분 1', pictogram: 'GHS08', signal: '위험', src: 'moel', ref: '1.2.10' },

    // 환경 유해성 (별표 2 1.3)
    { id: 'aq-acute-1', group: '환경 유해성', label: '수생환경 유해성 급성 구분 1', pictogram: 'GHS09', signal: '경고', src: 'moel', ref: '1.3.1' },
    { id: 'aq-chronic-2', group: '환경 유해성', label: '수생환경 유해성 만성 구분 2', pictogram: 'GHS09', signal: '없음', src: 'moel', ref: '1.3.1', note: '그림문자는 붙지만 신호어는 없어요. 만성 구분 3·4는 둘 다 없어요.' },
    { id: 'ozone-1', group: '환경 유해성', label: '오존층 유해성 구분 1', pictogram: 'GHS07', signal: '경고', src: 'moel', ref: '1.3.1', note: '고시 원문에서 오존층 유해성은 수생환경 유해성과 같은 1.3.1 번호를 써요.' },
  ],
};
