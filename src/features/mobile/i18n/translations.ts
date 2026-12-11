export type Locale = "ko" | "en" | "ja" | "zh";

export const SUPPORTED_LOCALES: Locale[] = ["ko", "en", "ja", "zh"];

export const localeLabel: Record<Locale, string> = {
  ko: "한국어",
  en: "English",
  ja: "日本語",
  zh: "中文",
};

export const promptExamplesByLocale: Record<Locale, string[]> = {
  ko: [
    "경복궁 보고 인사동 걷는 반나절 코스",
    "지금 열리는 축제 위주로 코스 짜줘",
    "비 오는 날 실내 박물관 위주로 둘러보기",
    "혼자 조용히 고궁 산책하는 코스",
    "가족이랑 같이 갈만한 무료 코스",
  ],
  en: [
    "A half-day course seeing Gyeongbokgung and walking Insadong",
    "Build a course around festivals happening now",
    "Indoor museums for a rainy day",
    "A quiet solo walk through a palace",
    "A free course good for the whole family",
  ],
  ja: [
    "景福宮を見て仁寺洞を歩く半日コース",
    "今開催中の祭り中心のコースを組んで",
    "雨の日は屋内の博物館中心に回る",
    "一人で静かに古宮を散歩するコース",
    "家族で行ける無料のコース",
  ],
  zh: [
    "游览景福宫并漫步仁寺洞的半日路线",
    "以正在举行的节庆为主安排路线",
    "雨天以室内博物馆为主的路线",
    "独自安静漫步古宫的路线",
    "适合全家出游的免费路线",
  ],
};

const ko = {
  heroTitle: "오늘은 어디로 갈까요?",
  quickBrowse: "지도에서 찾기",
  searchInputAria: "원하는 코스 입력",
  searchPlaceholder: "원하는 코스를 말해보세요.",
  locateNearbyAria: "내 주변 지역으로 찾기",
  locateNearbyTitle: "내 주변으로 찾기",
  searchSubmitPromptAria: "이 문장으로 코스 검색",
  searchSubmitAutoAria: "코스 자동 추천 받기",
  searchSubmitPromptTitle: "검색",
  searchSubmitAutoTitle: "자동생성",
  aiCourseBadge: "AI 추천",
  basicCourseBadge: "기본 추천",
  aiFallbackNotice: "지금은 AI 추천을 불러오지 못해 기본 추천으로 보여드려요.",
  confirmTutorialTitle: "사용법을 다시 볼까요?",
  confirmTutorialBody: "처음 열었을 때 보여드린 짧은 안내를 다시 보여드려요.",
  confirmTutorialOk: "다시 보기",
  confirmFeedbackTitle: "의견을 보낼까요?",
  confirmFeedbackBody: "의견을 적는 설문 페이지가 새 창으로 열려요.",
  confirmFeedbackOk: "열기",
  menuTheme: "화면 모드",
  themeAuto: "자동",
  themeLight: "라이트",
  themeDark: "다크",
  menuTutorial: "사용법 다시 보기",
  menuFeedback: "의견 보내기",
  menuOpenAria: "메뉴 열기",
  menuCloseAria: "메뉴 닫기",
  menuExplore: "바로 탐색하기",
  menuProfile: "프로필",
  menuLanguage: "언어",
  publishClearAll: "전체 삭제",
  locationDenied: "위치 권한이 꺼져 있어요. 브라우저 설정에서 위치를 허용해 주세요.",
  locationFailed: "현재 위치를 가져오지 못했어요. 잠시 뒤에 다시 눌러 주세요.",
  feedbackAria: "이 추천 어땠나요?",
  feedbackLabel: "이번 추천",
  feedbackGood: "좋아요",
  feedbackBad: "별로예요",
  feedbackThanks: "의견 감사합니다.",
  feedbackWhyPlaces: "추천이 이상해요",
  feedbackWhyConditions: "조건을 안 지켰어요",
  feedbackWhyOther: "직접 작성",
  feedbackCommentPlaceholder: "어떤 점이 아쉬웠나요",
  feedbackSend: "보내기",
  refineInputAria: "AI에게 코스 수정 요청하기",
  refinePlaceholder: "코스를 고쳐달라고 말해보세요",
  refineSubmitAria: "수정 요청 보내기",
  refineExample1: "카페 하나 더 추가해줘",
  refineExample2: "점심 먹을 식당 넣어줘",
  refineExample3: "마지막 장소는 빼줘",
  refineExample4: "저녁에 술 한잔할 곳 넣어줘",
  refineDone: "요청대로 코스를 고쳤어요.",
  refineNoChange: "코스는 그대로 두었어요.",
  refineFailed: "지금은 코스를 고치지 못했어요. 잠시 뒤 다시 시도해 주세요.",
  refineTooManyStops: "코스는 최대 8곳까지 담을 수 있어요. 먼저 하나를 빼고 다시 요청해 주세요.",
  refreshCourseAria: "다른 코스 추천받기",
  refreshCourseTitle: "다른 코스 추천받기",
  radiusLabel: "반경 {km}km",
  radiusNarrower: "좁게",
  radiusWider: "넓게",
  radiusUnavailable: "지금은 반경을 조정할 수 없어요.",
  radiusNoPlaces: "이 지역엔 그만큼 좁힐/넓힐 장소가 부족해요.",
  radiusNoWiderRoom: "더 넓힐 수 있는 곳이 없어요. 이 범위 안의 장소를 이미 다 포함했어요.",
  navigateCourseAria: "이 코스로 길찾기 (지도 앱 선택)",
  navigateCourseTitle: "길찾기",
  sharedCourseFallbackTitle: "공유받은 코스",
  sharedCourseAuthor: "링크로 받은 코스",
  shareSheetTitle: "코스 공유",
  shareCopyLink: "링크 복사",
  shareMoreApps: "더보기",
  shareKakaoShort: "카카오톡",
  shareSaveImageShort: "이미지 저장",
  courseSummary: "예상 {minutes}분",
  reorderAria: "순서 변경 (끌어서 이동)",
  pinStopAria: "이 장소 위치 고정",
  unpinStopAria: "고정 해제",
  swapToggleAria: "다른 장소 보기",

  tasteFind: "나의 취향 찾기",


  tasteFindHint: "몇 가지만 고르면 추천이 나에게 맞춰져요",


  tasteMine: "나의 취향",


  tasteEdit: "수정",


  tasteUsedFor: "추천과 탐색 순서에 반영돼요",

  tasteBack: "이전",

  tasteSkip: "건너뛰기",

  tasteSkipped: "건너뛰었어요",


  tasteReset: "나의 취향 초기화",


  tasteStep: "{n} / {total}",


  tasteQ_company: "누구랑 여행해요?",


  tasteA_company: "혼자서 자유롭게",


  tasteB_company: "누군가와 함께",


  tasteShortA_company: "혼자",


  tasteShortB_company: "함께",


  tasteQ_companion: "누구와 함께해요?",


  tasteCompanion_friends: "친구",


  tasteCompanion_couple: "연인",


  tasteCompanion_family: "가족",


  tasteTapHint: "하나를 눌러 골라요",


  tasteQ_fame: "어떤 곳이 끌려요?",



  tasteA_fame: "요즘 뜨는 핫플",



  tasteB_fame: "아는 사람만 아는 로컬",



  tasteShortA_fame: "핫플",



  tasteShortB_fame: "로컬",



  tasteQ_novelty: "여행 스타일은?",



  tasteA_novelty: "새로운 경험에 도전",



  tasteB_novelty: "검증된 곳으로 안전하게",



  tasteShortA_novelty: "도전",



  tasteShortB_novelty: "안정",



  tasteQ_mood: "어떤 분위기가 좋아요?",



  tasteA_mood: "북적이는 활기",



  tasteB_mood: "한적한 여유",



  tasteShortA_mood: "활기",



  tasteShortB_mood: "한적",



  tasteQ_era: "어떤 서울이 더 궁금해요?",



  tasteA_era: "옛 서울의 역사·전통",



  tasteB_era: "요즘 서울의 트렌드",



  tasteShortA_era: "역사",



  tasteShortB_era: "트렌드",



  tasteQ_setting: "어디가 더 좋아요?",



  tasteA_setting: "바깥 공기 마시며",



  tasteB_setting: "실내에서 편하게",



  tasteShortA_setting: "야외",



  tasteShortB_setting: "실내",



  tasteQ_pace: "하루를 어떻게 보내요?",



  tasteA_pace: "몇 곳만 여유롭게",



  tasteB_pace: "최대한 알차게",



  tasteShortA_pace: "여유롭게",



  tasteShortB_pace: "알차게",



  tastePrev: "이전 질문",




  tasteCloseAria: "취향 찾기 닫기",




  tasteBoth: "둘 다 좋아요",



  tasteSwipeHint: "좌우로 밀거나 눌러서 골라요",


  tasteSummary: "{traits} 여행자",



  duelLabel: "둘 중 어디?",


  closedSwapHeading: "{day} 휴무라 변경했어요.",


  closedSwapToday: "오늘",


  closedSwapUndo: "되돌리기",



  closedToday: "오늘 휴무",




  goFirstScreen: "첫 화면으로",


  similarCoursesHeading: "비슷한 코스",


  duelTitleArea: "{area}, 어디 갈래요?",


  duelTitle: "어느 코스가 더 끌려요?",


  duelHint: "고르면 다른 사람들의 선택을 볼 수 있어요",


  duelVotes: "{count}명이 골랐어요",



  duelOpenCourse: "코스 보기 ›",



  duelChangeHint: "다시 누르면 취소, 다른 쪽을 누르면 바꿔요",
  swapHeading: "{name} 대신 갈 만한 곳",
  swapEmpty: "바꿀 만한 다른 장소를 찾지 못했어요.",
  swapPickLabel: "교체",
  swappedBadge: "교체됨",
  nearbyOursHeading: "근처 식당·카페",
  optimizeRouteAria: "순서 최적화 (가장 짧은 동선)",
  optimizeDone: "동선을 가장 짧게 정리했어요",
  optimizeAlready: "이미 가장 짧은 동선이에요",
  optimizeDoneMeals: "식사 순서는 그대로 두고 동선을 가장 짧게 정리했어요",
  optimizeAlreadyMeals: "식사 순서를 지킨 가장 짧은 동선이에요",
  optimizePromptTitle: "동선을 최적화할까요?",
  optimizePromptBody: "지금 순서보다 더 짧게 이동할 수 있어요.",
  optimizePromptYes: "최적화하고 확정",
  optimizePromptNo: "그대로 확정",
  deleteAria: "삭제",
  confirmCourse: "코스 확정하기 ({count}곳)",
  otherPlacesHeading: "다른 장소도 볼까요?",
  categoryMoreAria: "{category} 더보기",
  categoryMore: "더보기",
  addToChainLabel: "담기",
  navExplore: "탐색",
  navMap: "지도",
  mapSearchPlaceholder: "장소나 주소를 검색해 보세요",
  mapFilterAll: "전체",
  mapFilterSights: "명소",
  mapSearchThisArea: "이 지역에서 찾기",
  mapExploreAround: "주변 살펴보기",
  mapAddStop: "담기",
  mapAddedStop: "담음",
  mapDetails: "자세히",
  mapCourseTray: "내 코스 {count}곳",
  mapViewCourse: "코스 보기",
  mapNoResults: "검색 결과가 없어요.",
  mapSearchFailed: "검색하지 못했어요. 잠시 뒤 다시 시도해 주세요.",
  mapNothingNearby: "이 근처에는 보여 줄 장소가 아직 없어요.",
  mapRemoveStopAria: "{name} 빼기",
  mapAddressTag: "주소",
  navProfile: "프로필",
  exploreHeading: "탐색",
  exploreSearchAria: "코스 검색",
  exploreSearchPlaceholder: "원하는 코스를 자유롭게 검색해 보세요",
  exploreSortAll: "전체",
  rankingWeekly: "주간 랭킹",
  rankingLive: "실시간 랭킹",
  rankingLiveShort: "실시간",
  rankingWeeklyShort: "주간",
  exploreEmpty: "검색 조건에 맞는 코스가 없어요.",
  seoulWide: "서울 전역",

  placeDetailAria: "{name} 상세 정보",
  placeDetailCloseAria: "장소 상세 닫기",
  photoCloseAria: "사진 닫기",
  descriptionExpand: "자세히 보기",
  descriptionCollapse: "접기",
  statDuration: "관람 시간",
  statDurationDining: "머무는 시간",
  statFee: "이용 요금",
  statHours: "운영 시간",
  liveOpenNow: "영업 중",
  liveClosedNow: "영업 종료",
  liveToday: "오늘",
  liveFromGoogle: "Google 지도 정보 · 실시간",
  liveCheckNaver: "네이버지도에서 영업시간 보기",

  liveNoHours: "확인된 정보 없음",


  stayAbout: "약 {duration}",
  aiSummaryBadge: "AI 요약",
  mapAppsHeading: "지도 앱에서 보기",
  mapKakao: "카카오맵",
  mapNaver: "네이버지도",
  mapGoogle: "Google 지도",
  savedByCount: "{count}명이 저장",
  addToChain: "코스에 추가",
  addedToChain: "코스에 추가됨",
  reserveButton: "예매하기",
  reservationComingSoon: "예매 연동은 준비 중이에요. 조금만 기다려주세요!",
  bookmarkPlaceAria: "장소 저장하기",
  bookmarkedPlaceAria: "저장 해제하기",
  savedPlacesHeading: "저장한 장소",
  placeBadgeNear: "주변",
  placeBadgePopular: "인기",
  placeBadgeRecommended: "추천",
  emptySavedPlaces: "아직 저장한 장소가 없어요. 장소 상세에서 북마크 아이콘을 눌러보세요.",

  myCourseBadge: "내 코스",

  visibilityMenuHeading: "공개 범위",
  visibilityChanged: "공개 범위를 바꿨어요 · {name}",
  visibilityPublic: "전체 공개",
  visibilityLink: "링크 공유",
  visibilityPrivate: "비공개",
  back: "← 뒤로",
  backAria: "뒤로 가기",
  statPlaces: "장소",
  statDurationTotal: "예상 시간",
  statSaved: "저장",
  placesCount: "{count}곳",
  minutesCount: "{count}분",
  legFromPrevious: "이전 장소에서 {minutes}분",
  shareDone: "공유했어요.",
  shareLinkCopied: "공유 링크를 복사했어요.",
  shareLinkFailed: "공유 링크 복사에 실패했어요.",
  shareImageNeedsTwo: "이미지를 만들려면 장소가 2곳 이상 필요해요.",
  shareImageFailed: "이미지 저장을 준비하지 못했어요. 다시 시도해 주세요.",
  shareImageSaved: "코스 카드 이미지를 저장했어요.",
  likeButton: "♥ 좋아요 {count}",
  savedButton: "저장됨",
  saveButton: "저장하기",
  shareButton: "공유하기",
  kakaoShareButton: "카카오톡 공유",
  kakaoShareFailed: "카카오톡 공유를 불러오지 못했어요.",
  shareOtherButton: "인스타그램 · 틱톡 등으로 공유",
  saveImageButton: "이미지로 저장",
  loadToChainButton: "내 코스로 불러오기",
  moreOptionsAria: "더보기",
  deleteChainButton: "코스 삭제",
  deleteButton: "삭제",
  deleteChainConfirmTitle: "이 코스를 삭제할까요?",
  deleteChainConfirmBody: "삭제하면 되돌릴 수 없어요.",
  commentsHeading: "댓글 {count}",
  commentPlaceholder: "댓글을 남겨보세요",
  commentSubmit: "등록",
  commentSubmitAria: "댓글 등록",
  commentEmpty: "아직 댓글이 없어요. 첫 댓글을 남겨보세요!",
  commentSignInHint: "로그인하면 댓글을 남길 수 있어요.",
  commentDelete: "삭제",
  commentFailed: "댓글을 등록하지 못했어요. 잠시 후 다시 시도해 주세요.",
  sampleBadge: "TEST",
  sampleBadgeAria: "테스트용 예시 코스",
  commentSummarizeButton: "AI 요약",
  commentSummaryLoading: "요약하는 중…",
  commentSummaryLabel: "AI가 요약한 댓글",
  commentSummaryFailed: "지금은 요약할 수 없어요. 잠시 후 다시 시도해 주세요.",

  publishNeedsTwoPlaces: "코스를 확정하려면 장소가 2곳 이상 필요해요.",
  publishNeedsTitle: "제목을 2자 이상 입력해주세요.",
  publishHeading: "코스 확정하기",
  publishSubtitle: "{count}개 장소 · 이 코스에 제목과 설명을 붙여 저장해보세요.",
  publishTitleLabel: "제목",
  publishTitlePlaceholder: "예: 경복궁과 인사동을 잇는 하루",
  publishDescriptionLabel: "설명",
  publishDescriptionPlaceholder: "이 코스를 어떤 사람에게 추천하고 싶나요?",
  coverBadge: "대표",
  setCoverAria: "대표 사진으로 설정",
  publishCoverLabel: "대표 사진",
  publishCoverAddAria: "내 사진 올리기 (앨범에서 고르거나 사진 찍기)",
  publishCoverOwnAria: "내가 올린 사진",
  publishCoverFailed: "사진을 불러오지 못했어요. 다른 사진으로 다시 시도해 주세요.",
  publishCoverHint: "코스 목록에 보이는 사진이에요. 나중에 코스 상세에서 바꿀 수 있어요.",
  visibilityPublicHint: "탐색 피드에 노출돼요",
  visibilityLinkHint: "링크가 있는 사람만 볼 수 있어요",
  visibilityPrivateHint: "나만 볼 수 있어요",
  cancel: "취소",
  saveCourse: "코스 저장",

  signInHeading: "로그인하고 내 코스를 관리해보세요",
  signInSubtitle: "지금은 목업 로그인이라 실제 계정 없이 체험할 수 있어요.",
  signInButton: "카카오로 시작하기 (목업)",
  signInSubtitleGoogle: "구글 계정으로 바로 로그인해요.\n내 코스와 저장은 이 기기에 보관돼요.",
  googleSignInFailed: "구글 로그인에 실패했어요. 다시 시도해 주세요.",
  sessionSignInAgain: "계정 연결이 끊겨서 로그아웃됐어요. 다시 로그인하면 내 코스와 좋아요가 계정에 저장되고, 공개한 코스가 다른 사람에게도 보여요.",
  googleContinue: "Google로 계속하기",
  termsLink: "이용약관",
  privacyLink: "개인정보처리방침",
  generatingStep1: "마음에 맞는 장소를 고르는 중",
  generatingStep2: "걷기 좋은 동선을 짜는 중",
  generatingStep3: "식당과 카페를 곁들이는 중",
  tabMine: "만든 코스",
  tabSaved: "저장한 코스·장소",
  tabLiked: "좋아요한 코스",
  tabRecent: "최근 본 코스",
  tabSettings: "설정",
  profileShareTitle: "프로필 공유",
  profileShareButton: "공유하기",
  profileShareHint: "QR을 찍거나 링크를 열면 내 프로필과 코스를 볼 수 있어요.",
  profileShareQrAria: "프로필 QR 코드",
  settingsAccount: "계정",
  settingsGoogleAccount: "Google 계정",
  settingsDeleteAccount: "회원 탈퇴",
  confirmDeleteTitle: "정말 탈퇴할까요?",
  confirmDeleteBody: "올린 코스, 댓글, 좋아요, 팔로우가 모두 지워지고 되돌릴 수 없어요.",
  confirmDeleteOk: "탈퇴하기",
  deleteAccountFailed: "탈퇴하지 못했어요. 잠시 후 다시 해주세요.",
  settingsDefaultVisibility: "새 코스 공개 범위",
  settingsDefaultVisibilityHint: "코스를 올릴 때 처음 골라져 있는 값이에요.",
  settingsDisplay: "화면",
  settingsHelp: "도움",
  settingsInfo: "정보",
  settingsVersion: "버전",
  notifTitle: "알림",
  notifOpenAria: "알림 열기",
  notifMarkAllRead: "모두 읽음",
  notifTabAll: "전체",
  notifTabFollow: "팔로우",
  notifTabReaction: "반응",
  notifTabComment: "댓글",
  notifToday: "오늘",
  notifThisWeek: "이번 주",
  notifEarlier: "이전",
  notifEmpty: "아직 알림이 없어요. 누군가 나를 팔로우하거나 내 코스에 반응하면 여기에 모여요.",
  notifSignIn: "로그인하면 팔로우, 좋아요, 댓글 소식을 여기서 볼 수 있어요.",
  notifNewToast: "새 알림 {n}개",
  notifJustNow: "방금",
  notifMinutes: "{n}분 전",
  notifHours: "{n}시간 전",
  notifDays: "{n}일 전",
  notifFollowOne: "{name}님이 나를 팔로우했어요",
  notifFollowMany: "{name}님 외 {n}명이 나를 팔로우했어요",
  notifLikeOne: "{name}님이 '{course}' 코스를 좋아해요",
  notifLikeMany: "{name}님 외 {n}명이 '{course}' 코스를 좋아해요",
  notifSaveOne: "{name}님이 '{course}' 코스를 저장했어요",
  notifSaveMany: "{name}님 외 {n}명이 '{course}' 코스를 저장했어요",
  notifComment: "{name}님이 '{course}' 코스에 댓글을 남겼어요",
  notifReply: "{name}님이 내 댓글에 답글을 남겼어요",
  notifCourseFallback: "내",
  settingsNotifications: "알림",
  settingsNotifHint: "끈 알림은 목록과 새 알림 표시에서 빠져요.",
  emptyMine: "아직 만든 코스가 없어요. 홈에서 코스를 확정해보세요.",
  emptySaved: "아직 저장한 코스가 없어요. 탐색이나 랭킹에서 마음에 드는 코스를 저장해보세요.",
  emptyLiked: "아직 좋아요한 코스가 없어요. 마음에 드는 코스에 하트를 눌러보세요.",
  emptyRecent: "아직 살펴본 코스가 없어요.",
  travelerName: "여행자님",
  signOut: "로그아웃",
  statLiked: "좋아요",
  statFollowers: "팔로워",
  statFollowing: "팔로잉",
  editProfile: "프로필 편집",
  nicknameLabel: "닉네임",
  nicknameHint: "다른 사람에게 보이는 이름이에요. 비워 두면 구글 이름을 써요.",
  nicknameSetupTitle: "닉네임을 정해 주세요",
  nicknameSetupBody: "내 코스와 댓글에 이 이름이 보여요. 정하지 않으면 가입한 구글 이름({name})이 그대로 보여요. 나중에 프로필 편집에서 언제든 바꿀 수 있어요.",
  nicknameSetupPlaceholder: "예: 서울산책러",
  nicknameSetupSave: "이 닉네임 쓰기",
  nicknameSetupSkip: "구글 이름 그대로 쓰기",
  profilePhotoLabel: "프로필 사진",
  changePhoto: "사진 바꾸기",
  useGooglePhoto: "구글 사진으로",
  profileSave: "저장",
  profileSaveFailed: "저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
  followButton: "팔로우",
  followingButton: "팔로잉",
  followSignInHint: "로그인하면 팔로우할 수 있어요.",
  exploreSortFollowing: "팔로잉",
  homeBrowseTitle: "탐색",
  homeTrendSubtitle: "지금 인기 있는 코스",
  homeTrendShow: "트렌드 코스 펼치기",
  homeTrendTuck: "트렌드 코스 내리기",
  homeBrowseCounts: "좋아요 {likes} · 저장 {saved}",
  followingFeedEmpty: "팔로우한 사람의 공개 코스가 여기에 모여요.",
  languageSetting: "언어",
  languageMenuAria: "언어 선택",

  categoryListCloseAria: "목록 닫기",
  categoryListAria: "{area} {category} 목록",

  creatorMadeCourses: "만든 코스",
  creatorReceivedLikes: "받은 좋아요",
  creatorCoursesHeading: "{name}님의 코스",
  creatorEmpty: "아직 공개된 코스가 없어요.",

  mapMissingKey: "지도를 사용하려면 카카오 지도 API 키(NEXT_PUBLIC_KAKAO_MAP_APP_KEY)가 필요해요.",
  mapLoadFailed: "지도를 불러오지 못했어요. 잠시 후 다시 시도해주세요.",
  markerAria: "{name} 마커",

  constellationPreviewAria: "코스 별자리 미리보기",
  zoomInAria: "지도 확대",
  zoomOutAria: "지도 축소",
  resetViewAria: "전체 동선 보기",
  mapTapToMove: "탭하면 지도를 움직일 수 있어요",
  viewAsConstellationAria: "별자리 카드로 보기",
  viewAsMapAria: "지도로 보기",

  tourIntroTitle: "처음이신가요?",
  tourIntroSubtitle: "핵심 기능을 30초 안에 소개해드릴게요.",
  tourStart: "튜토리얼 시작하기",
  tourSkip: "건너뛰기",
  tourPrev: "이전",
  tourNext: "다음",
  tourFinish: "시작하기",
  tourStep1Title: "AI에게 코스 물어보기",
  tourStep1Desc: "원하는 분위기나 스타일을 문장으로 말하면 AI가 알아서 코스를 짜드려요.",
  tourStep2Title: "탐색",
  tourStep2Desc: "지금 사람들이 많이 보는 코스예요. 카드를 누르면 바로 보고, 위로 쓸어 올리면 전체 목록이 펼쳐져요.",
  tourStep3Title: "메뉴",
  tourStep3Desc: "가고 싶은 곳이 정해져 있다면 메뉴의 '지도에서 찾기'로 장소를 검색해 담아 보세요. 둘러보기, 화면 모드, 언어도 여기 있어요.",

  categoryHeritage: "문화재",
  categoryAttraction: "관광지",
  categoryCulture: "문화시설",
  categoryFestival: "축제행사",
  categoryRestaurant: "식당",
  categoryCafe: "카페",
  categoryBar: "술집",
  diningCheckInfo: "카카오맵에서 영업시간·메뉴 보기",

  defaultMoodPrompt: "오늘 분위기에 맞는 코스를 추천해줘",
  nearbyCoursePrompt: "내 주변 코스",
  startedFromPlacePrompt: "{name}에서 시작한 코스",
};

export type TranslationKey = keyof typeof ko;
type Dictionary = Record<TranslationKey, string>;

const en: Dictionary = {
  heroTitle: "Where should we go today?",
  quickBrowse: "Find on the map",
  searchInputAria: "Enter your desired course",
  searchPlaceholder: "Tell us the course you want.",
  locateNearbyAria: "Find places near me",
  locateNearbyTitle: "Find near me",
  searchSubmitPromptAria: "Search a course with this sentence",
  searchSubmitAutoAria: "Get an automatic course",
  searchSubmitPromptTitle: "Search",
  searchSubmitAutoTitle: "Auto-generate",
  aiCourseBadge: "AI Recommended",
  basicCourseBadge: "Basic Recommended",
  aiFallbackNotice: "AI recommendations aren't available right now, so this is a basic recommendation instead.",
  confirmTutorialTitle: "Watch the tour again?",
  confirmTutorialBody: "We'll show the short introduction you saw when you first opened the app.",
  confirmTutorialOk: "Show me",
  confirmFeedbackTitle: "Send us your feedback?",
  confirmFeedbackBody: "A feedback form will open in a new window.",
  confirmFeedbackOk: "Open",
  menuTheme: "Appearance",
  themeAuto: "Auto",
  themeLight: "Light",
  themeDark: "Dark",
  menuTutorial: "How to use",
  menuFeedback: "Send feedback",
  menuOpenAria: "Open menu",
  menuCloseAria: "Close menu",
  menuExplore: "Explore now",
  menuProfile: "Profile",
  menuLanguage: "Language",
  publishClearAll: "Clear all",
  locationDenied: "Location is turned off. Allow it in your browser settings.",
  locationFailed: "Couldn't get your location. Please try again in a moment.",
  feedbackAria: "How was this recommendation?",
  feedbackLabel: "This pick",
  feedbackGood: "Good",
  feedbackBad: "Not good",
  feedbackThanks: "Thanks for your feedback.",
  feedbackWhyPlaces: "Odd recommendation",
  feedbackWhyConditions: "Didn't follow my request",
  feedbackWhyOther: "Write my own",
  feedbackCommentPlaceholder: "What was off?",
  feedbackSend: "Send",
  refineInputAria: "Ask the AI to change this course",
  refinePlaceholder: "Tell the AI how to change the course",
  refineSubmitAria: "Send the change request",
  refineExample1: "Add one more cafe",
  refineExample2: "Add a place for lunch",
  refineExample3: "Remove the last stop",
  refineExample4: "Add a bar for the evening",
  refineDone: "I changed the course as you asked.",
  refineNoChange: "I left the course as it was.",
  refineFailed: "Couldn't change the course right now. Please try again in a moment.",
  refineTooManyStops: "A course holds up to 8 stops. Remove one first, then ask again.",
  refreshCourseAria: "Get another course",
  refreshCourseTitle: "Get another course",
  radiusLabel: "Radius {km}km",
  radiusNarrower: "Narrower",
  radiusWider: "Wider",
  radiusUnavailable: "Radius can't be adjusted right now.",
  radiusNoPlaces: "Not enough places nearby to go narrower/wider here.",
  radiusNoWiderRoom: "There's no more room to widen — this range already covers every place available.",
  navigateCourseAria: "Get directions for this course (choose a map app)",
  navigateCourseTitle: "Directions",
  sharedCourseFallbackTitle: "Shared course",
  sharedCourseAuthor: "Shared with you",
  shareSheetTitle: "Share course",
  shareCopyLink: "Copy link",
  shareMoreApps: "More",
  shareKakaoShort: "KakaoTalk",
  shareSaveImageShort: "Save image",
  courseSummary: "About {minutes} min",
  reorderAria: "Reorder (drag)",
  pinStopAria: "Pin this stop in place",
  unpinStopAria: "Unpin",
  swapToggleAria: "See other places",

  tasteFind: "Find my taste",


  tasteFindHint: "Pick a few and recommendations fit you",


  tasteMine: "My taste",


  tasteEdit: "Edit",


  tasteUsedFor: "Used for recommendations and the explore order",

  tasteBack: "Back",

  tasteSkip: "Skip",

  tasteSkipped: "Skipped",


  tasteReset: "Reset my taste",


  tasteStep: "{n} / {total}",


  tasteQ_company: "Who do you travel with?",


  tasteA_company: "Solo, at my own pace",


  tasteB_company: "With someone",


  tasteShortA_company: "Solo",


  tasteShortB_company: "Together",


  tasteQ_companion: "Who's coming along?",


  tasteCompanion_friends: "Friends",


  tasteCompanion_couple: "Partner",


  tasteCompanion_family: "Family",


  tasteTapHint: "Tap one to choose",


  tasteQ_fame: "Which draws you more?",



  tasteA_fame: "Today's hot spots",



  tasteB_fame: "Local secrets",



  tasteShortA_fame: "Hot spots",



  tasteShortB_fame: "Local",



  tasteQ_novelty: "Your travel style?",



  tasteA_novelty: "Try something new",



  tasteB_novelty: "Stick to the proven",



  tasteShortA_novelty: "Adventurous",



  tasteShortB_novelty: "Classic",



  tasteQ_mood: "Which mood?",



  tasteA_mood: "Busy and lively",



  tasteB_mood: "Calm and quiet",



  tasteShortA_mood: "Lively",



  tasteShortB_mood: "Quiet",



  tasteQ_era: "Which Seoul interests you more?",



  tasteA_era: "Old Seoul's history",



  tasteB_era: "Seoul's trends today",



  tasteShortA_era: "History",



  tasteShortB_era: "Trends",



  tasteQ_setting: "Where would you rather be?",



  tasteA_setting: "Out in the open air",



  tasteB_setting: "Comfortably indoors",



  tasteShortA_setting: "Outdoors",



  tasteShortB_setting: "Indoors",



  tasteQ_pace: "How full a day?",



  tasteA_pace: "A few places, slowly",



  tasteB_pace: "As much as I can",



  tasteShortA_pace: "Slow",



  tasteShortB_pace: "Packed",



  tastePrev: "Previous",




  tasteCloseAria: "Close",




  tasteBoth: "Both",



  tasteSwipeHint: "Swipe or tap to choose",


  tasteSummary: "Traveler: {traits}",



  duelLabel: "Which one?",


  closedSwapHeading: "Closed {day}, so swapped.",


  closedSwapToday: "today",


  closedSwapUndo: "Undo",



  closedToday: "Closed today",




  goFirstScreen: "Back to start",


  similarCoursesHeading: "Similar courses",


  duelTitleArea: "{area}: where would you go?",


  duelTitle: "Which course do you like more?",


  duelHint: "Pick one to see what others chose",


  duelVotes: "{count} people picked",



  duelOpenCourse: "View course ›",



  duelChangeHint: "Tap again to undo, or the other to switch",
  swapHeading: "Instead of {name}",
  swapEmpty: "Couldn't find another place to swap in.",
  swapPickLabel: "Swap",
  swappedBadge: "Swapped",
  nearbyOursHeading: "Food and cafés nearby",
  optimizeRouteAria: "Optimize order (shortest route)",
  optimizeDone: "Reordered for the shortest route",
  optimizeAlready: "Already the shortest route",
  optimizeDoneMeals: "Reordered for the shortest route, meals kept in place",
  optimizeAlreadyMeals: "Already the shortest route with meals kept in place",
  optimizePromptTitle: "Optimize the route?",
  optimizePromptBody: "You could walk a shorter route than the current order.",
  optimizePromptYes: "Optimize and confirm",
  optimizePromptNo: "Confirm as is",
  deleteAria: "Delete",
  confirmCourse: "Confirm course ({count} spots)",
  otherPlacesHeading: "Want to see more places?",
  categoryMoreAria: "More {category}",
  categoryMore: "More",
  addToChainLabel: "Add",
  navExplore: "Explore",
  navMap: "Map",
  mapSearchPlaceholder: "Search a place or address",
  mapFilterAll: "All",
  mapFilterSights: "Sights",
  mapSearchThisArea: "Search this area",
  mapExploreAround: "Explore around",
  mapAddStop: "Add",
  mapAddedStop: "Added",
  mapDetails: "Details",
  mapCourseTray: "My course · {count} places",
  mapViewCourse: "View course",
  mapNoResults: "No results.",
  mapSearchFailed: "Couldn't search. Please try again in a moment.",
  mapNothingNearby: "Nothing to show around here yet.",
  mapRemoveStopAria: "Remove {name}",
  mapAddressTag: "Address",
  navProfile: "Profile",
  exploreHeading: "Explore",
  exploreSearchAria: "Search courses",
  exploreSearchPlaceholder: "Describe the course you want",
  exploreSortAll: "All",
  rankingWeekly: "Weekly",
  rankingLive: "Live",
  rankingLiveShort: "Live",
  rankingWeeklyShort: "Weekly",
  exploreEmpty: "No courses match your search.",
  seoulWide: "All of Seoul",

  placeDetailAria: "{name} details",
  placeDetailCloseAria: "Close place details",
  photoCloseAria: "Close photo",
  descriptionExpand: "Read more",
  descriptionCollapse: "Show less",
  statDuration: "Visit time",
  statDurationDining: "Time spent",
  statFee: "Admission fee",
  statHours: "Hours",
  liveOpenNow: "Open now",
  liveClosedNow: "Closed now",
  liveToday: "Today",
  liveFromGoogle: "From Google Maps · live",
  liveCheckNaver: "See hours on Naver Map",

  liveNoHours: "No hours found",


  stayAbout: "About {duration}",
  aiSummaryBadge: "AI summary",
  mapAppsHeading: "Open in a map app",
  mapKakao: "Kakao Map",
  mapNaver: "Naver Map",
  mapGoogle: "Google Maps",
  savedByCount: "Saved by {count}",
  addToChain: "Add to course",
  addedToChain: "Added to course",
  reserveButton: "Reserve",
  reservationComingSoon: "Booking isn't hooked up yet — coming soon!",
  bookmarkPlaceAria: "Save this place",
  bookmarkedPlaceAria: "Remove from saved",
  savedPlacesHeading: "Saved places",
  placeBadgeNear: "Nearby",
  placeBadgePopular: "Popular",
  placeBadgeRecommended: "Recommended",
  emptySavedPlaces: "No saved places yet. Tap the bookmark icon on a place's details.",

  myCourseBadge: "My course",

  visibilityMenuHeading: "Who can see it",
  visibilityChanged: "Changed who can see it · {name}",
  visibilityPublic: "Public",
  visibilityLink: "Link only",
  visibilityPrivate: "Private",
  back: "← Back",
  backAria: "Go back",
  statPlaces: "Places",
  statDurationTotal: "Est. time",
  statSaved: "Saved",
  placesCount: "{count} places",
  minutesCount: "{count} min",
  legFromPrevious: "{minutes} min from the previous stop",
  shareDone: "Shared.",
  shareLinkCopied: "Copied the share link.",
  shareLinkFailed: "Couldn't copy the share link.",
  shareImageNeedsTwo: "You need at least 2 places to make an image.",
  shareImageFailed: "Couldn't prepare the image. Please try again.",
  shareImageSaved: "Saved the course card image.",
  likeButton: "♥ Like {count}",
  savedButton: "Saved",
  saveButton: "Save",
  shareButton: "Share",
  kakaoShareButton: "Share to KakaoTalk",
  kakaoShareFailed: "Couldn't load KakaoTalk sharing.",
  shareOtherButton: "Share to Instagram, TikTok & more",
  saveImageButton: "Save as image",
  loadToChainButton: "Load into my courses",
  moreOptionsAria: "More options",
  deleteChainButton: "Delete course",
  deleteButton: "Delete",
  deleteChainConfirmTitle: "Delete this course?",
  deleteChainConfirmBody: "This can't be undone.",
  commentsHeading: "Comments {count}",
  commentPlaceholder: "Leave a comment",
  commentSubmit: "Post",
  commentSubmitAria: "Post comment",
  commentEmpty: "No comments yet. Be the first to leave one!",
  commentSignInHint: "Sign in to leave a comment.",
  commentDelete: "Delete",
  commentFailed: "Couldn't post your comment. Please try again in a moment.",
  sampleBadge: "TEST",
  sampleBadgeAria: "Sample course for testing",
  commentSummarizeButton: "AI summary",
  commentSummaryLoading: "Summarizing…",
  commentSummaryLabel: "Comments, summarized by AI",
  commentSummaryFailed: "Couldn't summarize right now. Try again in a moment.",

  publishNeedsTwoPlaces: "You need at least 2 places to confirm a course.",
  publishNeedsTitle: "Please enter a title of at least 2 characters.",
  publishHeading: "Confirm course",
  publishSubtitle: "{count} places · Give this course a title and description.",
  publishTitleLabel: "Title",
  publishTitlePlaceholder: "e.g. A day linking Gyeongbokgung and Insadong",
  publishDescriptionLabel: "Description",
  publishDescriptionPlaceholder: "Who would you recommend this course to?",
  coverBadge: "Cover",
  setCoverAria: "Set as cover photo",
  publishCoverLabel: "Cover photo",
  publishCoverAddAria: "Add your own photo (choose from the gallery or take one)",
  publishCoverOwnAria: "Your photo",
  publishCoverFailed: "Couldn't read that photo. Please try another one.",
  publishCoverHint: "This photo shows in course lists. You can change it later from the course page.",
  visibilityPublicHint: "Shown in the Explore feed",
  visibilityLinkHint: "Only people with the link can see it",
  visibilityPrivateHint: "Only you can see it",
  cancel: "Cancel",
  saveCourse: "Save course",

  signInHeading: "Sign in to manage your courses",
  signInSubtitle: "This is a mock sign-in, so you can try it without a real account.",
  signInButton: "Start with Kakao (mock)",
  signInSubtitleGoogle: "Sign in with your Google account.\nYour courses and saves stay on this device.",
  googleSignInFailed: "Google sign-in failed. Please try again.",
  sessionSignInAgain: "You were signed out because the connection to your account was lost. Sign in again to save your courses and likes to your account and show your public courses to others.",
  googleContinue: "Continue with Google",
  termsLink: "Terms",
  privacyLink: "Privacy",
  generatingStep1: "Picking places that fit",
  generatingStep2: "Planning a walkable route",
  generatingStep3: "Adding food and cafés",
  tabMine: "My courses",
  tabSaved: "Saved courses & places",
  tabLiked: "Liked courses",
  tabRecent: "Recently viewed",
  tabSettings: "Settings",
  profileShareTitle: "Share profile",
  profileShareButton: "Share",
  profileShareHint: "Scan the QR or open the link to see my profile and courses.",
  profileShareQrAria: "Profile QR code",
  settingsAccount: "Account",
  settingsGoogleAccount: "Google account",
  settingsDeleteAccount: "Delete account",
  confirmDeleteTitle: "Delete your account?",
  confirmDeleteBody: "Your courses, comments, likes and follows will be deleted. This can't be undone.",
  confirmDeleteOk: "Delete",
  deleteAccountFailed: "Couldn't delete the account. Please try again later.",
  settingsDefaultVisibility: "New course visibility",
  settingsDefaultVisibilityHint: "What's picked first when you post a course.",
  settingsDisplay: "Display",
  settingsHelp: "Help",
  settingsInfo: "About",
  settingsVersion: "Version",
  notifTitle: "Notifications",
  notifOpenAria: "Open notifications",
  notifMarkAllRead: "Mark all as read",
  notifTabAll: "All",
  notifTabFollow: "Follows",
  notifTabReaction: "Reactions",
  notifTabComment: "Comments",
  notifToday: "Today",
  notifThisWeek: "This week",
  notifEarlier: "Earlier",
  notifEmpty: "No notifications yet. When someone follows you or reacts to your courses, it shows up here.",
  notifSignIn: "Sign in to see follows, likes and comments here.",
  notifNewToast: "{n} new notifications",
  notifJustNow: "Just now",
  notifMinutes: "{n}m ago",
  notifHours: "{n}h ago",
  notifDays: "{n}d ago",
  notifFollowOne: "{name} followed you",
  notifFollowMany: "{name} and {n} others followed you",
  notifLikeOne: "{name} liked '{course}'",
  notifLikeMany: "{name} and {n} others liked '{course}'",
  notifSaveOne: "{name} saved '{course}'",
  notifSaveMany: "{name} and {n} others saved '{course}'",
  notifComment: "{name} commented on '{course}'",
  notifReply: "{name} replied to your comment",
  notifCourseFallback: "your course",
  settingsNotifications: "Notifications",
  settingsNotifHint: "Turned-off kinds are left out of the list and the new-notification dot.",
  emptyMine: "No courses yet. Confirm one from the home tab.",
  emptySaved: "No saved courses yet. Save one from Explore or Ranking.",
  emptyLiked: "No liked courses yet. Tap the heart on a course you like.",
  emptyRecent: "No recently viewed courses yet.",
  travelerName: "Traveler",
  signOut: "Sign out",
  statLiked: "Liked",
  statFollowers: "Followers",
  statFollowing: "Following",
  editProfile: "Edit profile",
  nicknameLabel: "Nickname",
  nicknameHint: "The name others see. Leave it empty to use your Google name.",
  nicknameSetupTitle: "Pick a nickname",
  nicknameSetupBody: "It shows on your courses and comments. If you skip it, your Google name ({name}) is shown. You can change it any time under Edit profile.",
  nicknameSetupPlaceholder: "e.g. SeoulWanderer",
  nicknameSetupSave: "Use this nickname",
  nicknameSetupSkip: "Keep my Google name",
  profilePhotoLabel: "Profile photo",
  changePhoto: "Change photo",
  useGooglePhoto: "Use Google photo",
  profileSave: "Save",
  profileSaveFailed: "Couldn't save. Please try again in a moment.",
  followButton: "Follow",
  followingButton: "Following",
  followSignInHint: "Sign in to follow people.",
  exploreSortFollowing: "Following",
  homeBrowseTitle: "Explore",
  homeTrendSubtitle: "Popular right now",
  homeTrendShow: "Show trending courses",
  homeTrendTuck: "Tuck trending courses away",
  homeBrowseCounts: "{likes} likes · {saved} saves",
  followingFeedEmpty: "Public courses from people you follow show up here.",
  languageSetting: "Language",
  languageMenuAria: "Select language",

  categoryListCloseAria: "Close list",
  categoryListAria: "{area} {category} list",

  creatorMadeCourses: "Courses made",
  creatorReceivedLikes: "Likes received",
  creatorCoursesHeading: "{name}'s courses",
  creatorEmpty: "No public courses yet.",

  mapMissingKey: "A Kakao Maps API key (NEXT_PUBLIC_KAKAO_MAP_APP_KEY) is required to use the map.",
  mapLoadFailed: "Couldn't load the map. Please try again shortly.",
  markerAria: "{name} marker",

  constellationPreviewAria: "Course constellation preview",
  zoomInAria: "Zoom in",
  zoomOutAria: "Zoom out",
  resetViewAria: "Show full route",
  mapTapToMove: "Tap the map to move it",
  viewAsConstellationAria: "View as constellation card",
  viewAsMapAria: "View as map",

  tourIntroTitle: "First time here?",
  tourIntroSubtitle: "We'll walk you through the key features in 30 seconds.",
  tourStart: "Start tutorial",
  tourSkip: "Skip",
  tourPrev: "Previous",
  tourNext: "Next",
  tourFinish: "Get started",
  tourStep1Title: "Ask AI for a course",
  tourStep1Desc: "Describe the mood or style you want, and AI will build a course for you.",
  tourStep2Title: "Explore",
  tourStep2Desc: "The courses people are looking at right now. Tap a card to open it, or swipe up for the full list.",
  tourStep3Title: "Menu",
  tourStep3Desc: "Already have a place in mind? Use 'Find on the map' in the menu to search for it and add it. Browsing, screen mode and language are here too.",

  categoryHeritage: "Heritage",
  categoryAttraction: "Attraction",
  categoryCulture: "Culture Facility",
  categoryFestival: "Festival",
  categoryRestaurant: "Restaurant",
  categoryCafe: "Cafe",
  categoryBar: "Bar",
  diningCheckInfo: "Check hours and menu on Kakao Map",

  defaultMoodPrompt: "Recommend a course that matches today's mood",
  nearbyCoursePrompt: "Course near me",
  startedFromPlacePrompt: "A course starting from {name}",
};

const ja: Dictionary = {
  heroTitle: "今日はどこへ行きましょうか？",
  quickBrowse: "地図で探す",
  searchInputAria: "希望のコースを入力",
  searchPlaceholder: "希望するコースを話してください。",
  locateNearbyAria: "近くのエリアで探す",
  locateNearbyTitle: "近くで探す",
  searchSubmitPromptAria: "この文章でコースを検索",
  searchSubmitAutoAria: "コースを自動でおすすめ",
  searchSubmitPromptTitle: "検索",
  searchSubmitAutoTitle: "自動生成",
  aiCourseBadge: "AIおすすめ",
  basicCourseBadge: "基本おすすめ",
  aiFallbackNotice: "現在AIのおすすめを読み込めないため、基本のおすすめを表示しています。",
  confirmTutorialTitle: "使い方をもう一度見ますか？",
  confirmTutorialBody: "最初に開いたときの短い案内をもう一度表示します。",
  confirmTutorialOk: "見る",
  confirmFeedbackTitle: "ご意見を送りますか？",
  confirmFeedbackBody: "ご意見を入力するフォームが新しいウィンドウで開きます。",
  confirmFeedbackOk: "開く",
  menuTheme: "画面モード",
  themeAuto: "自動",
  themeLight: "ライト",
  themeDark: "ダーク",
  menuTutorial: "使い方をもう一度見る",
  menuFeedback: "ご意見を送る",
  menuOpenAria: "メニューを開く",
  menuCloseAria: "メニューを閉じる",
  menuExplore: "すぐに探す",
  menuProfile: "プロフィール",
  menuLanguage: "言語",
  publishClearAll: "すべて削除",
  locationDenied: "位置情報がオフです。ブラウザの設定で許可してください。",
  locationFailed: "現在地を取得できませんでした。しばらくしてからもう一度お試しください。",
  feedbackAria: "このおすすめはいかがでしたか？",
  feedbackLabel: "今回のおすすめ",
  feedbackGood: "いいね",
  feedbackBad: "いまいち",
  feedbackThanks: "ご意見ありがとうございます。",
  feedbackWhyPlaces: "おすすめが変",
  feedbackWhyConditions: "条件を守っていない",
  feedbackWhyOther: "自分で書く",
  feedbackCommentPlaceholder: "気になった点は？",
  feedbackSend: "送る",
  refineInputAria: "AIにコースの変更をお願いする",
  refinePlaceholder: "コースの変更をAIに伝えてください",
  refineSubmitAria: "変更リクエストを送る",
  refineExample1: "カフェをもう1つ追加して",
  refineExample2: "ランチできる店を入れて",
  refineExample3: "最後のスポットを外して",
  refineExample4: "夜に一杯飲める店を入れて",
  refineDone: "リクエスト通りにコースを変更しました。",
  refineNoChange: "コースはそのままにしました。",
  refineFailed: "今はコースを変更できませんでした。しばらくしてからもう一度お試しください。",
  refineTooManyStops: "コースには最大8か所まで入れられます。先に1か所外してからもう一度お願いします。",
  refreshCourseAria: "別のコースをおすすめ",
  refreshCourseTitle: "別のコースをおすすめ",
  radiusLabel: "半径{km}km",
  radiusNarrower: "狭く",
  radiusWider: "広く",
  radiusUnavailable: "今は半径を調整できません。",
  radiusNoPlaces: "この範囲には広げる/狭める場所が足りません。",
  radiusNoWiderRoom: "これ以上広げられる範囲がありません。この範囲内の場所はすべて含まれています。",
  navigateCourseAria: "このコースの経路案内(地図アプリを選択)",
  navigateCourseTitle: "経路案内",
  sharedCourseFallbackTitle: "共有されたコース",
  sharedCourseAuthor: "リンクで受け取ったコース",
  shareSheetTitle: "コースを共有",
  shareCopyLink: "リンクをコピー",
  shareMoreApps: "その他",
  shareKakaoShort: "カカオトーク",
  shareSaveImageShort: "画像を保存",
  courseSummary: "約{minutes}分",
  reorderAria: "順序変更(ドラッグ)",
  pinStopAria: "この場所の位置を固定",
  unpinStopAria: "固定を解除",
  swapToggleAria: "ほかの場所を見る",

  tasteFind: "好みを見つける",


  tasteFindHint: "いくつか選ぶとおすすめがあなた向けに",


  tasteMine: "わたしの好み",


  tasteEdit: "編集",


  tasteUsedFor: "おすすめと探索の並びに反映されます",

  tasteBack: "戻る",

  tasteSkip: "スキップ",

  tasteSkipped: "スキップ済み",


  tasteReset: "好みをリセット",


  tasteStep: "{n} / {total}",


  tasteQ_company: "誰と旅行する？",


  tasteA_company: "ひとりで自由に",


  tasteB_company: "誰かと一緒に",


  tasteShortA_company: "ひとり",


  tasteShortB_company: "一緒",


  tasteQ_companion: "誰と一緒？",


  tasteCompanion_friends: "友だち",


  tasteCompanion_couple: "恋人",


  tasteCompanion_family: "家族",


  tasteTapHint: "ひとつタップして選んでね",


  tasteQ_fame: "どちらに惹かれる？",



  tasteA_fame: "今話題のスポット",



  tasteB_fame: "知る人ぞ知るローカル",



  tasteShortA_fame: "話題",



  tasteShortB_fame: "ローカル",



  tasteQ_novelty: "旅のスタイルは？",



  tasteA_novelty: "新しい体験に挑戦",



  tasteB_novelty: "定番で安心",



  tasteShortA_novelty: "挑戦",



  tasteShortB_novelty: "定番",



  tasteQ_mood: "どんな雰囲気が好き？",



  tasteA_mood: "にぎやかな活気",



  tasteB_mood: "のんびり静か",



  tasteShortA_mood: "にぎやか",



  tasteShortB_mood: "静か",



  tasteQ_era: "どっちのソウルが気になる？",



  tasteA_era: "昔のソウルの歴史・伝統",



  tasteB_era: "今のソウルのトレンド",



  tasteShortA_era: "歴史",



  tasteShortB_era: "トレンド",



  tasteQ_setting: "どっちが好き？",



  tasteA_setting: "外の空気を感じて",



  tasteB_setting: "室内でゆったり",



  tasteShortA_setting: "屋外",



  tasteShortB_setting: "屋内",



  tasteQ_pace: "一日の過ごし方は？",



  tasteA_pace: "少しの場所をゆったり",



  tasteB_pace: "できるだけぎっしり",



  tasteShortA_pace: "ゆったり",



  tasteShortB_pace: "ぎっしり",



  tastePrev: "前の質問",




  tasteCloseAria: "閉じる",




  tasteBoth: "どっちも好き",



  tasteSwipeHint: "左右にスワイプかタップで選んでね",


  tasteSummary: "{traits}な旅行者",



  duelLabel: "どっちにする？",


  closedSwapHeading: "{day}休みのため変更しました。",


  closedSwapToday: "今日",


  closedSwapUndo: "元に戻す",



  closedToday: "本日休業",




  goFirstScreen: "最初の画面へ",


  similarCoursesHeading: "似ているコース",


  duelTitleArea: "{area}、どこに行く？",


  duelTitle: "どちらのコースに惹かれる？",


  duelHint: "選ぶとみんなの選択が見られます",


  duelVotes: "{count}人が選びました",



  duelOpenCourse: "コースを見る ›",



  duelChangeHint: "もう一度押すと取り消し、もう一方で変更",
  swapHeading: "{name}の代わりに行ける場所",
  swapEmpty: "入れ替えられる別の場所が見つかりませんでした。",
  swapPickLabel: "入れ替え",
  swappedBadge: "入れ替え済み",
  nearbyOursHeading: "近くのお店・カフェ",
  optimizeRouteAria: "順序を最適化(最短ルート)",
  optimizeDone: "最短ルートに並べ替えました",
  optimizeAlready: "すでに最短ルートです",
  optimizeDoneMeals: "食事の順番はそのままで、最短ルートに並べ替えました",
  optimizeAlreadyMeals: "食事の順番を保った最短ルートです",
  optimizePromptTitle: "ルートを最適化しますか？",
  optimizePromptBody: "今の順番より短い移動距離にできます。",
  optimizePromptYes: "最適化して確定",
  optimizePromptNo: "そのまま確定",
  deleteAria: "削除",
  confirmCourse: "コースを確定 ({count}か所)",
  otherPlacesHeading: "他の場所も見てみますか？",
  categoryMoreAria: "{category}をもっと見る",
  categoryMore: "もっと見る",
  addToChainLabel: "追加",
  navExplore: "探す",
  navMap: "地図",
  mapSearchPlaceholder: "場所や住所を検索",
  mapFilterAll: "すべて",
  mapFilterSights: "名所",
  mapSearchThisArea: "このエリアで探す",
  mapExploreAround: "周辺を見る",
  mapAddStop: "追加",
  mapAddedStop: "追加済み",
  mapDetails: "詳細",
  mapCourseTray: "マイコース {count}か所",
  mapViewCourse: "コースを見る",
  mapNoResults: "検索結果がありません。",
  mapSearchFailed: "検索できませんでした。しばらくしてからもう一度お試しください。",
  mapNothingNearby: "この付近に表示できる場所はまだありません。",
  mapRemoveStopAria: "{name}を外す",
  mapAddressTag: "住所",
  navProfile: "プロフィール",
  exploreHeading: "探す",
  exploreSearchAria: "コース検索",
  exploreSearchPlaceholder: "探したいコースを自由に入力",
  exploreSortAll: "すべて",
  rankingWeekly: "週間",
  rankingLive: "リアルタイム",
  rankingLiveShort: "ライブ",
  rankingWeeklyShort: "週間",
  exploreEmpty: "検索条件に合うコースがありません。",
  seoulWide: "ソウル全域",

  placeDetailAria: "{name}の詳細情報",
  placeDetailCloseAria: "場所詳細を閉じる",
  photoCloseAria: "写真を閉じる",
  descriptionExpand: "詳しく見る",
  descriptionCollapse: "閉じる",
  statDuration: "観覧時間",
  statDurationDining: "滞在時間",
  statFee: "利用料金",
  statHours: "営業時間",
  liveOpenNow: "営業中",
  liveClosedNow: "営業時間外",
  liveToday: "今日",
  liveFromGoogle: "Google マップの情報 · リアルタイム",
  liveCheckNaver: "NAVER地図で営業時間を見る",

  liveNoHours: "情報なし",


  stayAbout: "約{duration}",
  aiSummaryBadge: "AI要約",
  mapAppsHeading: "地図アプリで見る",
  mapKakao: "Kakaoマップ",
  mapNaver: "Naverマップ",
  mapGoogle: "Googleマップ",
  savedByCount: "{count}人が保存",
  addToChain: "コースに追加",
  addedToChain: "コースに追加済み",
  reserveButton: "予約する",
  reservationComingSoon: "予約連携は準備中です。もう少しお待ちください！",
  bookmarkPlaceAria: "場所を保存",
  bookmarkedPlaceAria: "保存を解除",
  savedPlacesHeading: "保存した場所",
  placeBadgeNear: "近く",
  placeBadgePopular: "人気",
  placeBadgeRecommended: "おすすめ",
  emptySavedPlaces: "まだ保存した場所がありません。場所の詳細でブックマークアイコンを押してみましょう。",

  myCourseBadge: "マイコース",

  visibilityMenuHeading: "公開範囲",
  visibilityChanged: "公開範囲を変更しました · {name}",
  visibilityPublic: "全体公開",
  visibilityLink: "リンク共有",
  visibilityPrivate: "非公開",
  back: "← 戻る",
  backAria: "戻る",
  statPlaces: "場所",
  statDurationTotal: "所要時間",
  statSaved: "保存",
  placesCount: "{count}か所",
  minutesCount: "{count}分",
  legFromPrevious: "前の場所から{minutes}分",
  shareDone: "共有しました。",
  shareLinkCopied: "共有リンクをコピーしました。",
  shareLinkFailed: "共有リンクのコピーに失敗しました。",
  shareImageNeedsTwo: "画像を作成するには場所が2か所以上必要です。",
  shareImageFailed: "画像の準備に失敗しました。もう一度お試しください。",
  shareImageSaved: "コースカード画像を保存しました。",
  likeButton: "♥ いいね {count}",
  savedButton: "保存済み",
  saveButton: "保存する",
  shareButton: "共有する",
  kakaoShareButton: "カカオトークで共有",
  kakaoShareFailed: "カカオトーク共有を読み込めませんでした。",
  shareOtherButton: "インスタ・TikTokなどで共有",
  saveImageButton: "画像として保存",
  loadToChainButton: "自分のコースに読み込む",
  moreOptionsAria: "その他のオプション",
  deleteChainButton: "コースを削除",
  deleteButton: "削除",
  deleteChainConfirmTitle: "このコースを削除しますか？",
  deleteChainConfirmBody: "削除すると元に戻せません。",
  commentsHeading: "コメント {count}",
  commentPlaceholder: "コメントを残してみましょう",
  commentSubmit: "投稿",
  commentSubmitAria: "コメントを投稿",
  commentEmpty: "まだコメントがありません。最初のコメントを残してみましょう！",
  commentSignInHint: "ログインするとコメントできます。",
  commentDelete: "削除",
  commentFailed: "コメントを投稿できませんでした。しばらくしてからもう一度お試しください。",
  sampleBadge: "TEST",
  sampleBadgeAria: "テスト用のサンプルコース",
  commentSummarizeButton: "AI要約",
  commentSummaryLoading: "要約中…",
  commentSummaryLabel: "AIによるコメント要約",
  commentSummaryFailed: "今は要約できません。しばらくしてからもう一度お試しください。",

  publishNeedsTwoPlaces: "コースを確定するには場所が2か所以上必要です。",
  publishNeedsTitle: "タイトルを2文字以上入力してください。",
  publishHeading: "コースを確定",
  publishSubtitle: "{count}か所 · このコースにタイトルと説明を付けて保存しましょう。",
  publishTitleLabel: "タイトル",
  publishTitlePlaceholder: "例: 景福宮と仁寺洞をつなぐ一日",
  publishDescriptionLabel: "説明",
  publishDescriptionPlaceholder: "このコースを誰におすすめしたいですか？",
  coverBadge: "代表",
  setCoverAria: "代表写真に設定",
  publishCoverLabel: "代表写真",
  publishCoverAddAria: "自分の写真を追加（アルバムから選ぶか撮影）",
  publishCoverOwnAria: "追加した写真",
  publishCoverFailed: "写真を読み込めませんでした。別の写真でもう一度お試しください。",
  publishCoverHint: "コース一覧に表示される写真です。あとでコース詳細から変更できます。",
  visibilityPublicHint: "「探す」フィードに表示されます",
  visibilityLinkHint: "リンクを知っている人だけが見られます",
  visibilityPrivateHint: "自分だけが見られます",
  cancel: "キャンセル",
  saveCourse: "コースを保存",

  signInHeading: "ログインしてコースを管理しましょう",
  signInSubtitle: "現在はモックログインのため、実際のアカウントなしで体験できます。",
  signInButton: "カカオで始める(モック)",
  signInSubtitleGoogle: "Googleアカウントでログインできます。\nコースと保存はこの端末に保管されます。",
  googleSignInFailed: "Googleログインに失敗しました。もう一度お試しください。",
  sessionSignInAgain: "アカウントとの接続が切れたためログアウトしました。もう一度ログインすると、コースやいいねがアカウントに保存され、公開したコースが他の人にも表示されます。",
  googleContinue: "Googleで続ける",
  termsLink: "利用規約",
  privacyLink: "プライバシー",
  generatingStep1: "ぴったりの場所を選んでいます",
  generatingStep2: "歩きやすいルートを組んでいます",
  generatingStep3: "食事とカフェを加えています",
  tabMine: "作成したコース",
  tabSaved: "保存したコース・場所",
  tabLiked: "いいねしたコース",
  tabRecent: "最近見たコース",
  tabSettings: "設定",
  profileShareTitle: "プロフィールを共有",
  profileShareButton: "共有",
  profileShareHint: "QRを読み取るかリンクを開くと、プロフィールとコースが見られます。",
  profileShareQrAria: "プロフィールのQRコード",
  settingsAccount: "アカウント",
  settingsGoogleAccount: "Google アカウント",
  settingsDeleteAccount: "退会する",
  confirmDeleteTitle: "本当に退会しますか？",
  confirmDeleteBody: "投稿したコース、コメント、いいね、フォローがすべて削除され、元に戻せません。",
  confirmDeleteOk: "退会する",
  deleteAccountFailed: "退会できませんでした。しばらくしてからもう一度お試しください。",
  settingsDefaultVisibility: "新しいコースの公開範囲",
  settingsDefaultVisibilityHint: "コースを投稿するときの初期設定です。",
  settingsDisplay: "表示",
  settingsHelp: "ヘルプ",
  settingsInfo: "情報",
  settingsVersion: "バージョン",
  notifTitle: "お知らせ",
  notifOpenAria: "お知らせを開く",
  notifMarkAllRead: "すべて既読",
  notifTabAll: "すべて",
  notifTabFollow: "フォロー",
  notifTabReaction: "反応",
  notifTabComment: "コメント",
  notifToday: "今日",
  notifThisWeek: "今週",
  notifEarlier: "それ以前",
  notifEmpty: "まだお知らせはありません。誰かにフォローされたり、コースに反応があるとここに届きます。",
  notifSignIn: "ログインすると、フォロー・いいね・コメントのお知らせをここで見られます。",
  notifNewToast: "新しいお知らせ {n}件",
  notifJustNow: "たった今",
  notifMinutes: "{n}分前",
  notifHours: "{n}時間前",
  notifDays: "{n}日前",
  notifFollowOne: "{name}さんがあなたをフォローしました",
  notifFollowMany: "{name}さんほか{n}人があなたをフォローしました",
  notifLikeOne: "{name}さんが「{course}」にいいねしました",
  notifLikeMany: "{name}さんほか{n}人が「{course}」にいいねしました",
  notifSaveOne: "{name}さんが「{course}」を保存しました",
  notifSaveMany: "{name}さんほか{n}人が「{course}」を保存しました",
  notifComment: "{name}さんが「{course}」にコメントしました",
  notifReply: "{name}さんがあなたのコメントに返信しました",
  notifCourseFallback: "あなたのコース",
  settingsNotifications: "お知らせ",
  settingsNotifHint: "オフにした種類は一覧と新着マークに出ません。",
  emptyMine: "まだ作成したコースがありません。ホームでコースを確定してみましょう。",
  emptySaved: "まだ保存したコースがありません。「探す」タブやランキングで気に入ったコースを保存しましょう。",
  emptyLiked: "まだいいねしたコースがありません。気に入ったコースにハートを押してみましょう。",
  emptyRecent: "まだ見たコースがありません。",
  travelerName: "旅行者さん",
  signOut: "ログアウト",
  statLiked: "いいね",
  statFollowers: "フォロワー",
  statFollowing: "フォロー中",
  editProfile: "プロフィール編集",
  nicknameLabel: "ニックネーム",
  nicknameHint: "ほかの人に表示される名前です。空欄ならGoogleの名前を使います。",
  nicknameSetupTitle: "ニックネームを決めてください",
  nicknameSetupBody: "あなたのコースとコメントにこの名前が表示されます。決めない場合はGoogleの名前（{name}）がそのまま表示されます。あとからプロフィール編集でいつでも変えられます。",
  nicknameSetupPlaceholder: "例：ソウルさんぽ",
  nicknameSetupSave: "このニックネームにする",
  nicknameSetupSkip: "Googleの名前のままにする",
  profilePhotoLabel: "プロフィール写真",
  changePhoto: "写真を変更",
  useGooglePhoto: "Googleの写真に戻す",
  profileSave: "保存",
  profileSaveFailed: "保存できませんでした。しばらくしてからもう一度お試しください。",
  followButton: "フォロー",
  followingButton: "フォロー中",
  followSignInHint: "ログインするとフォローできます。",
  exploreSortFollowing: "フォロー中",
  homeBrowseTitle: "探す",
  homeTrendSubtitle: "いま人気のコース",
  homeTrendShow: "人気コースを表示",
  homeTrendTuck: "人気コースを下げる",
  homeBrowseCounts: "いいね {likes} · 保存 {saved}",
  followingFeedEmpty: "フォローした人の公開コースがここに集まります。",
  languageSetting: "言語",
  languageMenuAria: "言語を選択",

  categoryListCloseAria: "リストを閉じる",
  categoryListAria: "{area} {category} リスト",

  creatorMadeCourses: "作成したコース",
  creatorReceivedLikes: "獲得したいいね",
  creatorCoursesHeading: "{name}さんのコース",
  creatorEmpty: "まだ公開されたコースがありません。",

  mapMissingKey: "地図を使用するにはKakao Maps APIキー(NEXT_PUBLIC_KAKAO_MAP_APP_KEY)が必要です。",
  mapLoadFailed: "地図を読み込めませんでした。しばらくしてから再度お試しください。",
  markerAria: "{name}のマーカー",

  constellationPreviewAria: "コース星座プレビュー",
  zoomInAria: "地図を拡大",
  zoomOutAria: "地図を縮小",
  resetViewAria: "全ルートを表示",
  mapTapToMove: "タップすると地図を動かせます",
  viewAsConstellationAria: "星座カードで見る",
  viewAsMapAria: "地図で見る",

  tourIntroTitle: "はじめてですか？",
  tourIntroSubtitle: "主な機能を30秒でご紹介します。",
  tourStart: "チュートリアルを始める",
  tourSkip: "スキップ",
  tourPrev: "前へ",
  tourNext: "次へ",
  tourFinish: "始める",
  tourStep1Title: "AIにコースを聞く",
  tourStep1Desc: "希望する雰囲気やスタイルを文章で伝えると、AIがコースを組み立てます。",
  tourStep2Title: "探す",
  tourStep2Desc: "いま多くの人が見ているコースです。カードを押すとすぐ開き、上にスワイプすると全体の一覧が広がります。",
  tourStep3Title: "メニュー",
  tourStep3Desc: "行きたい場所が決まっているなら、メニューの「地図で探す」で検索して追加してみてください。一覧、画面モード、言語もここにあります。",

  categoryHeritage: "文化財",
  categoryAttraction: "観光地",
  categoryCulture: "文化施設",
  categoryFestival: "祭り・イベント",
  categoryRestaurant: "レストラン",
  categoryCafe: "カフェ",
  categoryBar: "バー・居酒屋",
  diningCheckInfo: "営業時間・メニューをカカオマップで確認",

  defaultMoodPrompt: "今日の気分に合うコースをおすすめして",
  nearbyCoursePrompt: "近くのコース",
  startedFromPlacePrompt: "{name}から始まるコース",
};

const zh: Dictionary = {
  heroTitle: "今天要去哪里呢？",
  quickBrowse: "在地图上找",
  searchInputAria: "输入想要的路线",
  searchPlaceholder: "告诉我们您想要的路线。",
  locateNearbyAria: "查找附近区域",
  locateNearbyTitle: "查找附近",
  searchSubmitPromptAria: "用这句话搜索路线",
  searchSubmitAutoAria: "自动推荐路线",
  searchSubmitPromptTitle: "搜索",
  searchSubmitAutoTitle: "自动生成",
  aiCourseBadge: "AI推荐",
  basicCourseBadge: "基础推荐",
  aiFallbackNotice: "目前无法获取AI推荐，已为您显示基础推荐。",
  confirmTutorialTitle: "要再看一次使用方法吗?",
  confirmTutorialBody: "将再次显示首次打开时的简短介绍。",
  confirmTutorialOk: "再看一次",
  confirmFeedbackTitle: "要发送意见吗?",
  confirmFeedbackBody: "将在新窗口中打开意见反馈表单。",
  confirmFeedbackOk: "打开",
  menuTheme: "显示模式",
  themeAuto: "自动",
  themeLight: "浅色",
  themeDark: "深色",
  menuTutorial: "再看一次使用方法",
  menuFeedback: "发送意见",
  menuOpenAria: "打开菜单",
  menuCloseAria: "关闭菜单",
  menuExplore: "直接探索",
  menuProfile: "个人主页",
  menuLanguage: "语言",
  publishClearAll: "全部删除",
  locationDenied: "定位已关闭,请在浏览器设置中允许。",
  locationFailed: "无法获取当前位置,请稍后再试。",
  feedbackAria: "这个推荐怎么样?",
  feedbackLabel: "本次推荐",
  feedbackGood: "不错",
  feedbackBad: "不太好",
  feedbackThanks: "感谢您的反馈。",
  feedbackWhyPlaces: "推荐很奇怪",
  feedbackWhyConditions: "没有满足条件",
  feedbackWhyOther: "自己写",
  feedbackCommentPlaceholder: "哪里不满意?",
  feedbackSend: "发送",
  refineInputAria: "让AI修改这条路线",
  refinePlaceholder: "告诉AI想怎么修改路线",
  refineSubmitAria: "发送修改请求",
  refineExample1: "再加一家咖啡馆",
  refineExample2: "加一个吃午饭的地方",
  refineExample3: "去掉最后一站",
  refineExample4: "加一家晚上小酌的地方",
  refineDone: "已按您的要求修改路线。",
  refineNoChange: "路线保持不变。",
  refineFailed: "暂时无法修改路线，请稍后再试。",
  refineTooManyStops: "一条路线最多可放8个地点。请先去掉一个再试。",
  refreshCourseAria: "换一个路线",
  refreshCourseTitle: "换一个路线",
  radiusLabel: "半径{km}km",
  radiusNarrower: "更窄",
  radiusWider: "更宽",
  radiusUnavailable: "现在无法调整半径。",
  radiusNoPlaces: "这个区域附近的地点不够，无法再缩小/扩大。",
  radiusNoWiderRoom: "没有可以再扩大的范围了，当前范围内的地点已全部包含。",
  navigateCourseAria: "这条路线的导航(选择地图应用)",
  navigateCourseTitle: "导航",
  sharedCourseFallbackTitle: "分享的路线",
  sharedCourseAuthor: "通过链接收到的路线",
  shareSheetTitle: "分享路线",
  shareCopyLink: "复制链接",
  shareMoreApps: "更多",
  shareKakaoShort: "KakaoTalk",
  shareSaveImageShort: "保存图片",
  courseSummary: "预计{minutes}分钟",
  reorderAria: "调整顺序(拖动)",
  pinStopAria: "固定此地点位置",
  unpinStopAria: "取消固定",
  swapToggleAria: "查看其他地点",

  tasteFind: "找到我的偏好",


  tasteFindHint: "选几项，推荐就更适合你",


  tasteMine: "我的偏好",


  tasteEdit: "修改",


  tasteUsedFor: "会用于推荐和探索排序",

  tasteBack: "上一步",

  tasteSkip: "跳过",

  tasteSkipped: "已跳过",


  tasteReset: "重置我的偏好",


  tasteStep: "{n} / {total}",


  tasteQ_company: "你和谁一起旅行？",


  tasteA_company: "一个人自由行",


  tasteB_company: "和别人一起",


  tasteShortA_company: "独自",


  tasteShortB_company: "结伴",


  tasteQ_companion: "和谁一起？",


  tasteCompanion_friends: "朋友",


  tasteCompanion_couple: "恋人",


  tasteCompanion_family: "家人",


  tasteTapHint: "点一个来选择",


  tasteQ_fame: "哪种更吸引你？",



  tasteA_fame: "当下热门打卡地",



  tasteB_fame: "内行人才知道的本地店",



  tasteShortA_fame: "热门",



  tasteShortB_fame: "本地",



  tasteQ_novelty: "你的旅行风格？",



  tasteA_novelty: "挑战新体验",



  tasteB_novelty: "选稳妥的经典",



  tasteShortA_novelty: "爱尝鲜",



  tasteShortB_novelty: "求稳",



  tasteQ_mood: "喜欢什么氛围？",



  tasteA_mood: "热闹有活力",



  tasteB_mood: "安静悠闲",



  tasteShortA_mood: "热闹",



  tasteShortB_mood: "安静",



  tasteQ_era: "你更好奇哪个首尔？",



  tasteA_era: "老首尔的历史传统",



  tasteB_era: "当下首尔的潮流",



  tasteShortA_era: "历史",



  tasteShortB_era: "潮流",



  tasteQ_setting: "更喜欢哪里？",



  tasteA_setting: "在户外呼吸新鲜空气",



  tasteB_setting: "在室内舒舒服服",



  tasteShortA_setting: "户外",



  tasteShortB_setting: "室内",



  tasteQ_pace: "一天怎么安排？",



  tasteA_pace: "慢慢逛几个地方",



  tasteB_pace: "尽量安排满",



  tasteShortA_pace: "悠闲",



  tasteShortB_pace: "充实",



  tastePrev: "上一题",




  tasteCloseAria: "关闭",




  tasteBoth: "两个都喜欢",



  tasteSwipeHint: "左右滑动或点击选择",


  tasteSummary: "{traits}型旅行者",



  duelLabel: "二选一",


  closedSwapHeading: "{day}休息，已替换。",


  closedSwapToday: "今天",


  closedSwapUndo: "撤销",



  closedToday: "今日休息",




  goFirstScreen: "返回首页",


  similarCoursesHeading: "相似路线",


  duelTitleArea: "{area}，去哪个？",


  duelTitle: "哪条路线更吸引你？",


  duelHint: "选一个就能看到大家的选择",


  duelVotes: "{count} 人参与",



  duelOpenCourse: "查看路线 ›",



  duelChangeHint: "再点一次取消，点另一个可更改",
  swapHeading: "替换{name}的地点",
  swapEmpty: "没有找到可替换的其他地点。",
  swapPickLabel: "替换",
  swappedBadge: "已替换",
  nearbyOursHeading: "附近的餐厅和咖啡馆",
  optimizeRouteAria: "优化顺序(最短路线)",
  optimizeDone: "已按最短路线重新排序",
  optimizeAlready: "已经是最短路线",
  optimizeDoneMeals: "保持用餐顺序，已按最短路线重新排序",
  optimizeAlreadyMeals: "保持用餐顺序的最短路线",
  optimizePromptTitle: "要优化路线吗？",
  optimizePromptBody: "可以比当前顺序走更短的路线。",
  optimizePromptYes: "优化并确认",
  optimizePromptNo: "按原样确认",
  deleteAria: "删除",
  confirmCourse: "确定路线 ({count}处)",
  otherPlacesHeading: "要看看其他地方吗？",
  categoryMoreAria: "更多{category}",
  categoryMore: "更多",
  addToChainLabel: "加入",
  navExplore: "探索",
  navMap: "地图",
  mapSearchPlaceholder: "搜索地点或地址",
  mapFilterAll: "全部",
  mapFilterSights: "景点",
  mapSearchThisArea: "搜索此区域",
  mapExploreAround: "查看周边",
  mapAddStop: "加入",
  mapAddedStop: "已加入",
  mapDetails: "详情",
  mapCourseTray: "我的路线 {count}处",
  mapViewCourse: "查看路线",
  mapNoResults: "没有搜索结果。",
  mapSearchFailed: "搜索失败，请稍后再试。",
  mapNothingNearby: "这附近暂时没有可显示的地点。",
  mapRemoveStopAria: "移除{name}",
  mapAddressTag: "地址",
  navProfile: "个人主页",
  exploreHeading: "探索",
  exploreSearchAria: "搜索路线",
  exploreSearchPlaceholder: "随意描述您想找的路线",
  exploreSortAll: "全部",
  rankingWeekly: "周榜",
  rankingLive: "实时榜",
  rankingLiveShort: "实时",
  rankingWeeklyShort: "每周",
  exploreEmpty: "没有符合搜索条件的路线。",
  seoulWide: "首尔全域",

  placeDetailAria: "{name}详情",
  placeDetailCloseAria: "关闭地点详情",
  photoCloseAria: "关闭照片",
  descriptionExpand: "查看详情",
  descriptionCollapse: "收起",
  statDuration: "游览时间",
  statDurationDining: "停留时间",
  statFee: "门票费用",
  statHours: "营业时间",
  liveOpenNow: "营业中",
  liveClosedNow: "已打烊",
  liveToday: "今天",
  liveFromGoogle: "来自 Google 地图 · 实时",
  liveCheckNaver: "在 NAVER 地图查看营业时间",

  liveNoHours: "暂无信息",


  stayAbout: "约 {duration}",
  aiSummaryBadge: "AI摘要",
  mapAppsHeading: "在地图应用中查看",
  mapKakao: "Kakao地图",
  mapNaver: "Naver地图",
  mapGoogle: "谷歌地图",
  savedByCount: "{count}人已收藏",
  addToChain: "加入路线",
  addedToChain: "已加入路线",
  reserveButton: "预约",
  reservationComingSoon: "预约功能还在准备中，敬请期待！",
  bookmarkPlaceAria: "收藏该地点",
  bookmarkedPlaceAria: "取消收藏",
  savedPlacesHeading: "收藏的地点",
  placeBadgeNear: "附近",
  placeBadgePopular: "热门",
  placeBadgeRecommended: "推荐",
  emptySavedPlaces: "还没有收藏的地点。在地点详情中点一下书签图标试试。",

  myCourseBadge: "我的路线",

  visibilityMenuHeading: "公开范围",
  visibilityChanged: "已更改公开范围 · {name}",
  visibilityPublic: "公开",
  visibilityLink: "链接分享",
  visibilityPrivate: "私密",
  back: "← 返回",
  backAria: "返回",
  statPlaces: "地点",
  statDurationTotal: "预计时间",
  statSaved: "收藏",
  placesCount: "{count}处",
  minutesCount: "{count}分钟",
  legFromPrevious: "距上一站{minutes}分钟",
  shareDone: "已分享。",
  shareLinkCopied: "已复制分享链接。",
  shareLinkFailed: "复制分享链接失败。",
  shareImageNeedsTwo: "至少需要2个地点才能生成图片。",
  shareImageFailed: "图片准备失败，请重试。",
  shareImageSaved: "已保存路线卡片图片。",
  likeButton: "♥ 点赞 {count}",
  savedButton: "已收藏",
  saveButton: "收藏",
  shareButton: "分享",
  kakaoShareButton: "分享到 KakaoTalk",
  kakaoShareFailed: "无法加载 KakaoTalk 分享。",
  shareOtherButton: "分享到 Instagram、TikTok 等",
  saveImageButton: "保存为图片",
  loadToChainButton: "载入我的路线",
  moreOptionsAria: "更多选项",
  deleteChainButton: "删除路线",
  deleteButton: "删除",
  deleteChainConfirmTitle: "要删除这条路线吗？",
  deleteChainConfirmBody: "删除后将无法恢复。",
  commentsHeading: "评论 {count}",
  commentPlaceholder: "写下你的评论",
  commentSubmit: "发布",
  commentSubmitAria: "发布评论",
  commentEmpty: "还没有评论。来写第一条评论吧！",
  commentSignInHint: "登录后即可发表评论。",
  commentDelete: "删除",
  commentFailed: "评论发布失败，请稍后再试。",
  sampleBadge: "TEST",
  sampleBadgeAria: "用于测试的示例路线",
  commentSummarizeButton: "AI 摘要",
  commentSummaryLoading: "正在总结…",
  commentSummaryLabel: "AI 评论摘要",
  commentSummaryFailed: "暂时无法总结，请稍后再试。",

  publishNeedsTwoPlaces: "确定路线至少需要2个地点。",
  publishNeedsTitle: "请输入至少2个字符的标题。",
  publishHeading: "确定路线",
  publishSubtitle: "{count}个地点 · 为这条路线添加标题和说明并保存吧。",
  publishTitleLabel: "标题",
  publishTitlePlaceholder: "例如: 串联景福宫与仁寺洞的一天",
  publishDescriptionLabel: "说明",
  publishDescriptionPlaceholder: "您想把这条路线推荐给谁？",
  coverBadge: "封面",
  setCoverAria: "设为封面照片",
  publishCoverLabel: "封面照片",
  publishCoverAddAria: "添加自己的照片（从相册选择或拍照）",
  publishCoverOwnAria: "你的照片",
  publishCoverFailed: "无法读取这张照片，请换一张再试。",
  publishCoverHint: "路线列表中显示的照片，之后可在路线详情中更改。",
  visibilityPublicHint: "会显示在探索页面",
  visibilityLinkHint: "只有拥有链接的人可以查看",
  visibilityPrivateHint: "只有您自己可以查看",
  cancel: "取消",
  saveCourse: "保存路线",

  signInHeading: "登录后管理您的路线",
  signInSubtitle: "目前为模拟登录，无需真实账号即可体验。",
  signInButton: "使用Kakao登录(模拟)",
  signInSubtitleGoogle: "使用谷歌账号登录。\n您的路线和收藏保存在此设备上。",
  googleSignInFailed: "谷歌登录失败，请重试。",
  sessionSignInAgain: "与账户的连接已断开，已为您退出登录。重新登录后，您的路线和点赞会保存到账户，公开的路线也会对其他人显示。",
  googleContinue: "使用谷歌账号继续",
  termsLink: "服务条款",
  privacyLink: "隐私政策",
  generatingStep1: "正在挑选合适的地点",
  generatingStep2: "正在规划适合步行的路线",
  generatingStep3: "正在加入餐厅和咖啡馆",
  tabMine: "创建的路线",
  tabSaved: "收藏的路线和地点",
  tabLiked: "点赞的路线",
  tabRecent: "最近浏览",
  tabSettings: "设置",
  profileShareTitle: "分享主页",
  profileShareButton: "分享",
  profileShareHint: "扫描二维码或打开链接，即可查看我的主页和路线。",
  profileShareQrAria: "主页二维码",
  settingsAccount: "账户",
  settingsGoogleAccount: "Google 账户",
  settingsDeleteAccount: "注销账户",
  confirmDeleteTitle: "确定要注销吗？",
  confirmDeleteBody: "你发布的路线、评论、点赞和关注都会被删除，且无法恢复。",
  confirmDeleteOk: "注销",
  deleteAccountFailed: "注销失败，请稍后再试。",
  settingsDefaultVisibility: "新路线的公开范围",
  settingsDefaultVisibilityHint: "发布路线时的默认选项。",
  settingsDisplay: "显示",
  settingsHelp: "帮助",
  settingsInfo: "关于",
  settingsVersion: "版本",
  notifTitle: "通知",
  notifOpenAria: "打开通知",
  notifMarkAllRead: "全部已读",
  notifTabAll: "全部",
  notifTabFollow: "关注",
  notifTabReaction: "互动",
  notifTabComment: "评论",
  notifToday: "今天",
  notifThisWeek: "本周",
  notifEarlier: "更早",
  notifEmpty: "还没有通知。有人关注你或对你的路线有互动时，会显示在这里。",
  notifSignIn: "登录后可以在这里查看关注、点赞和评论。",
  notifNewToast: "{n} 条新通知",
  notifJustNow: "刚刚",
  notifMinutes: "{n}分钟前",
  notifHours: "{n}小时前",
  notifDays: "{n}天前",
  notifFollowOne: "{name} 关注了你",
  notifFollowMany: "{name} 等 {n} 人关注了你",
  notifLikeOne: "{name} 赞了「{course}」",
  notifLikeMany: "{name} 等 {n} 人赞了「{course}」",
  notifSaveOne: "{name} 收藏了「{course}」",
  notifSaveMany: "{name} 等 {n} 人收藏了「{course}」",
  notifComment: "{name} 评论了「{course}」",
  notifReply: "{name} 回复了你的评论",
  notifCourseFallback: "你的路线",
  settingsNotifications: "通知",
  settingsNotifHint: "关闭的类型不会出现在列表和新通知提示中。",
  emptyMine: "还没有创建的路线。在首页确定一条路线吧。",
  emptySaved: "还没有收藏的路线。在探索或排行榜中收藏喜欢的路线吧。",
  emptyLiked: "还没有点赞的路线。给喜欢的路线点个赞吧。",
  emptyRecent: "还没有浏览过的路线。",
  travelerName: "旅行者",
  signOut: "退出登录",
  statLiked: "点赞",
  statFollowers: "粉丝",
  statFollowing: "关注",
  editProfile: "编辑资料",
  nicknameLabel: "昵称",
  nicknameHint: "其他人看到的名字。留空则使用 Google 名字。",
  nicknameSetupTitle: "设置一个昵称",
  nicknameSetupBody: "你的路线和评论会显示这个名字。不设置的话，会直接显示 Google 名字（{name}）。之后可以随时在编辑资料中修改。",
  nicknameSetupPlaceholder: "例如：首尔散步者",
  nicknameSetupSave: "使用这个昵称",
  nicknameSetupSkip: "继续用 Google 名字",
  profilePhotoLabel: "头像",
  changePhoto: "更换照片",
  useGooglePhoto: "使用 Google 照片",
  profileSave: "保存",
  profileSaveFailed: "保存失败，请稍后再试。",
  followButton: "关注",
  followingButton: "已关注",
  followSignInHint: "登录后即可关注。",
  exploreSortFollowing: "关注",
  homeBrowseTitle: "探索",
  homeTrendSubtitle: "当前热门路线",
  homeTrendShow: "显示热门路线",
  homeTrendTuck: "收起热门路线",
  homeBrowseCounts: "点赞 {likes} · 收藏 {saved}",
  followingFeedEmpty: "你关注的人的公开路线会显示在这里。",
  languageSetting: "语言",
  languageMenuAria: "选择语言",

  categoryListCloseAria: "关闭列表",
  categoryListAria: "{area} {category} 列表",

  creatorMadeCourses: "创建的路线",
  creatorReceivedLikes: "获得的点赞",
  creatorCoursesHeading: "{name}的路线",
  creatorEmpty: "还没有公开的路线。",

  mapMissingKey: "使用地图需要Kakao地图API密钥(NEXT_PUBLIC_KAKAO_MAP_APP_KEY)。",
  mapLoadFailed: "地图加载失败，请稍后重试。",
  markerAria: "{name}标记",

  constellationPreviewAria: "路线星座预览",
  zoomInAria: "放大地图",
  zoomOutAria: "缩小地图",
  resetViewAria: "查看完整路线",
  mapTapToMove: "点按后可拖动地图",
  viewAsConstellationAria: "以星座卡片查看",
  viewAsMapAria: "以地图查看",

  tourIntroTitle: "第一次使用吗？",
  tourIntroSubtitle: "我们将在30秒内为您介绍核心功能。",
  tourStart: "开始教程",
  tourSkip: "跳过",
  tourPrev: "上一步",
  tourNext: "下一步",
  tourFinish: "开始使用",
  tourStep1Title: "向AI询问路线",
  tourStep1Desc: "用一句话描述您想要的氛围或风格，AI会为您规划路线。",
  tourStep2Title: "探索",
  tourStep2Desc: "这是大家现在常看的路线。点卡片即可打开，向上滑动会展开完整列表。",
  tourStep3Title: "菜单",
  tourStep3Desc: "如果已经有想去的地方，用菜单里的“在地图上找”搜索并加入路线。浏览、显示模式和语言也在这里。",

  categoryHeritage: "文化遗产",
  categoryAttraction: "景点",
  categoryCulture: "文化设施",
  categoryFestival: "节庆活动",
  categoryRestaurant: "餐厅",
  categoryCafe: "咖啡馆",
  categoryBar: "酒吧",
  diningCheckInfo: "在 Kakao 地图查看营业时间和菜单",

  defaultMoodPrompt: "请推荐一条符合今天心情的路线",
  nearbyCoursePrompt: "附近的路线",
  startedFromPlacePrompt: "从{name}开始的路线",
};

export const dictionaries: Record<Locale, Dictionary> = { ko, en, ja, zh };
