import type { TestMeta } from "../test-meta";
import type { TestCategory } from "../test-catalog";

/**
 * 예약 공개 테스트 90종의 이름표.
 * 처음 10개는 하루 3개(2026-12-25 ~ 12-28 07:30), 나머지 80개는 하루 1개 12:30 KST(2026-12-29 ~ 2027-03-18).
 * 2026-12-28 사용자 결정으로 하루 3개 → 1개. 네이버 노출이 빠진 상태에서 페이지를 빨리 늘리지 않으려는 것.
 *
 * 공개 순서는 줄 순서이되, 철이 있는 것은 아래 SEASONAL 이 먼저 나간다. 한 줄 = slug | 제목 | 짧은 이름 | 영문 라벨 | 분류 | 설명 | 검색어(쉼표).
 * 공개 시각이 빌드 시각보다 미래면 목록·상세·결과·사이트맵 어디에도 나가지 않는다(블로그 예약과 같은 방식).
 * 시각이 지나면 윈도우 예약 작업 「MBTI · 블로그 예약 발행 반영」(scripts/blog-publish-tick.mjs)이 다시 빌드시킨다.
 * 문항·결과는 c1.ts ~ c9.ts 에 있다(10개씩, 이 표의 순서 그대로).
 */
const TABLE = `
solo-christmas|나홀로 크리스마스 테스트|나홀로 크리스마스|SOLO CHRISTMAS|성격|혼자 보내는 크리스마스를 떠올리며 내가 나를 챙기는 방식을 알아봅니다.|나홀로 크리스마스,혼자 크리스마스,크리스마스 심리테스트
osalhim|오살힘 테스트|오살힘|DAILY POWER|마음건강|오늘을 살아갈 힘이 어디서 나오는지 12문항으로 찾아봅니다.|오살힘 테스트,오살힘 뜻,신조어 테스트,힐링 테스트
some-signal|썸 신호 테스트|썸 신호|SOME SIGNAL|연애|좋아하는 사람에게 나도 모르게 보내는 썸 신호를 찾아봅니다.|썸 신호 테스트,썸 테스트,호감 신호,썸 심리테스트
after-holiday|연휴 후유증 테스트|연휴 후유증|AFTER HOLIDAY|마음건강|연휴가 끝난 다음 날의 모습으로 나의 회복 방식을 알아봅니다.|연휴 후유증 테스트,연휴 후유증,휴식 유형 테스트
lucky-vicky|럭키비키 테스트|럭키비키|LUCKY VICKY|성격|일이 꼬였을 때 나오는 첫 생각으로 나의 긍정 방식을 알아봅니다.|럭키비키 테스트,럭키비키 뜻,긍정 테스트,신조어 테스트
read-no-reply|읽씹 반응 테스트|읽씹 반응|READ NO REPLY|연애|읽고 답이 없을 때의 행동으로 연애할 때 내 마음을 들여다봅니다.|읽씹 테스트,읽씹 심리,연락 유형 테스트,연애 심리테스트
year-awards|올해의 나 시상식 테스트|올해의 나|MY AWARDS|성격|올 한 해의 나에게 상을 준다면 어떤 상인지 알아봅니다.|올해의 나 테스트,연말 심리테스트,연말 결산 테스트
shortcialing|숏셜링 테스트|숏셜링|SHORTCIALING|성격|짧게 만나고 헤어지는 모임이 나와 맞는지, 만남 취향을 봅니다.|숏셜링 테스트,숏셜링 뜻,모임 성향 테스트,신조어 테스트
ex-memory|이별 극복 유형 테스트|이별 극복|AFTER GOODBYE|연애|헤어진 뒤의 행동으로 내가 이별을 지나가는 방식을 알아봅니다.|이별 테스트,이별 극복 테스트,전 애인 잊는 법
photo-album|사진첩 성격 테스트|사진첩 성격|PHOTO ALBUM|성격|휴대폰 사진첩에 무엇이 쌓이는지로 내가 아끼는 것을 찾아봅니다.|사진첩 테스트,갤러리 성격 테스트,사진 심리테스트
brainrot|브레인롯 테스트|브레인롯|BRAIN ROT|마음건강|멍하니 화면을 넘기는 순간으로 내 머리가 지친 이유를 찾습니다.|브레인롯 테스트,브레인롯 뜻,쇼츠 중독 테스트
jealousy|질투 유형 테스트|질투 유형|JEALOUSY|연애|좋아하는 사람 앞에서 질투가 나오는 모양을 12문항으로 봅니다.|질투 테스트,질투 유형 테스트,연애 심리테스트
year-regret|올해 후회 유형 테스트|올해 후회|YEAR REGRET|마음건강|연말에 떠오르는 후회로 내가 정말 원했던 것을 알아봅니다.|후회 테스트,연말 심리테스트,올해 돌아보기
maxxing|맥싱 테스트|맥싱|MAXXING|성격|내가 끝까지 끌어올리고 싶은 것이 무엇인지 12문항으로 찾습니다.|맥싱 테스트,맥싱 뜻,신조어 테스트,몰입 테스트
love-confession|고백 스타일 테스트|고백 스타일|CONFESSION|연애|좋아한다고 말하는 순간을 떠올리며 나의 고백 방식을 알아봅니다.|고백 테스트,고백 유형,고백 스타일 테스트
cleaning-style|정리정돈 유형 테스트|정리정돈 유형|CLEANING STYLE|성격|방을 치우는 방식으로 내가 생각을 정리하는 습관을 알아봅니다.|정리정돈 테스트,청소 성격 테스트,대청소
eoneohwa|언어화 테스트|언어화|INTO WORDS|성격|느낀 것을 말로 옮기는 방식으로 나의 표현 습관을 알아봅니다.|언어화 테스트,언어화 뜻,표현력 테스트
anniversary|기념일 유형 테스트|기념일 유형|ANNIVERSARY|연애|기념일을 챙기는 모습으로 내가 사랑을 기억하는 방식을 봅니다.|기념일 테스트,커플 기념일,연애 유형 테스트
countdown|새해 카운트다운 테스트|새해 카운트다운|COUNTDOWN|성격|한 해의 마지막 10초를 보내는 모습으로 나의 마무리 방식을 봅니다.|새해 카운트다운,연말 심리테스트,제야의 종
word-of-2026|2026년 나의 단어 테스트|나의 단어|WORD OF 2026|성격|2026년의 나를 한 단어로 줄인다면 무엇인지 찾아봅니다.|2026년 테스트,올해의 단어 테스트,연말 결산 테스트
first-text|새해 첫 연락 테스트|새해 첫 연락|FIRST TEXT|연애|새해가 되자마자 떠오르는 사람과 연락 방식으로 속마음을 봅니다.|새해 연락 테스트,새해 인사,연락 심리테스트
new-year-morning|새해 첫날 유형 테스트|새해 첫날|NEW YEAR DAY|성격|1월 1일을 보내는 모습으로 내가 새 출발을 하는 방식을 봅니다.|새해 첫날 테스트,새해 심리테스트,해돋이
red-sheep|2027 붉은 양 테스트|2027 붉은 양|RED SHEEP|성격|붉은 양의 해에 나는 어떤 양으로 살게 될지 12문항으로 봅니다.|2027년 테스트,양띠 해,붉은 양의 해,새해 심리테스트
new-year-wish|새해 소원 테스트|새해 소원|NEW YEAR WISH|마음건강|새해 소원을 고르는 기준으로 지금 내 마음에 필요한 것을 찾습니다.|새해 소원 테스트,소원 심리테스트,새해 테스트
jaksim|작심삼일 테스트|작심삼일|THREE DAYS|성격|새해 결심이 흐지부지되는 순간으로 나에게 맞는 방법을 찾습니다.|작심삼일 테스트,새해 결심,습관 만들기 테스트
life-roi|인생 가성비 테스트|인생 가성비|LIFE ROI|성격|시간과 돈과 마음을 어디에 쓰는지로 나의 인생 계산법을 봅니다.|인생 가성비 테스트,라이프 ROI,가치관 테스트
date-plan|데이트 계획 유형 테스트|데이트 계획|DATE PLAN|연애|데이트를 준비하는 모습으로 내가 연애에서 맡는 역할을 봅니다.|데이트 테스트,데이트 유형,커플 심리테스트
diary-style|다이어리 유형 테스트|다이어리 유형|DIARY STYLE|성격|새 다이어리를 쓰는 방식으로 내가 하루를 대하는 태도를 봅니다.|다이어리 테스트,일기 유형,기록 성격 테스트
boredom|노잼 시기 테스트|노잼 시기|BORED DAYS|마음건강|요즘 다 재미없는 이유가 무엇인지 12문항으로 찾아봅니다.|노잼 시기 테스트,권태 테스트,무기력,인생 노잼
love-distance|장거리 연애 테스트|장거리 연애|LONG DISTANCE|연애|멀리 있는 사람과 만난다면 내 마음이 버티는 방식을 알아봅니다.|장거리 연애 테스트,장거리 커플,연애 성향
monday-mood|월요병 유형 테스트|월요병 유형|MONDAY MOOD|직장|일요일 밤부터 월요일 아침까지의 모습으로 월요병 유형을 봅니다.|월요병 테스트,월요병 유형,직장인 심리테스트
work-arrived|회사 와졌어 테스트|회사 와졌어|ARRIVED AT WORK|직장|정신 차려 보니 회사인 아침, 나의 출근 유형을 알아봅니다.|회사 와졌어 뜻,출근 유형 테스트,직장인 테스트,신조어 테스트
fight-makeup|화해 방식 테스트|화해 방식|MAKE UP|연애|다툰 뒤 먼저 하는 행동으로 내가 마음을 푸는 방식을 봅니다.|화해 테스트,커플 싸움,화해 방법,연애 심리테스트
morning-type|기상 유형 테스트|기상 유형|WAKE UP TYPE|성격|알람이 울린 뒤 10분의 모습으로 나의 하루 시동 방식을 봅니다.|기상 유형 테스트,아침형 인간 테스트,알람 테스트
lunch-menu|점심 메뉴 유형 테스트|점심 메뉴|LUNCH TIME|직장|점심 메뉴를 정하는 순간으로 내가 결정하는 방식을 알아봅니다.|점심 메뉴 테스트,점메추,결정 유형 테스트,직장인 테스트
crush-type|짝사랑 유형 테스트|짝사랑 유형|SECRET CRUSH|연애|혼자 좋아할 때의 모습으로 내 마음이 자라는 방식을 봅니다.|짝사랑 테스트,짝사랑 유형,연애 심리테스트
kakao-profile|카톡 프로필 성격 테스트|카톡 프로필|PROFILE TYPE|성격|프로필 사진과 상태 메시지로 내가 보이고 싶은 모습을 봅니다.|카톡 프로필 테스트,프사 심리테스트,프로필 사진 심리
quiet-quitting|조용한 퇴사 테스트|조용한 퇴사|QUIET QUITTING|직장|일과 나 사이의 거리를 12문항으로 재미있게 살펴봅니다.|조용한 퇴사 테스트,조용한 퇴사 뜻,직장인 심리테스트
love-pace|연애 속도 테스트|연애 속도|LOVE PACE|연애|마음이 열리는 빠르기로 나에게 편한 연애 속도를 알아봅니다.|연애 속도 테스트,금사빠 테스트,연애 성향
unread-badge|안 읽은 알림 테스트|안 읽은 알림|UNREAD BADGE|성격|빨간 알림 숫자를 대하는 방식으로 나의 정리 습관을 봅니다.|안 읽은 카톡 테스트,알림 테스트,성격 심리테스트
meeting-role|회의 역할 테스트|회의 역할|MEETING ROLE|직장|회의실에서 나오는 행동으로 내가 팀에서 맡는 자리를 찾습니다.|회의 유형 테스트,팀 역할 테스트,직장인 테스트
ideal-type|이상형 테스트|이상형|IDEAL TYPE|연애|자꾸 눈이 가는 순간으로 내가 끌리는 사람의 분위기를 찾습니다.|이상형 테스트,이상형 찾기,연애 심리테스트
emoji-style|이모티콘 성격 테스트|이모티콘 성격|EMOJI STYLE|성격|자주 보내는 이모티콘으로 내가 마음을 전하는 방식을 봅니다.|이모티콘 테스트,이모티콘 심리,말투 테스트
thank-you|고맙투우사 테스트|고맙투우사|THANK YOU|성격|고마운 마음을 전하는 모습으로 나의 감사 표현 유형을 봅니다.|고맙투우사 뜻,감사 표현 테스트,신조어 테스트
couple-nickname|애칭 유형 테스트|애칭 유형|NICKNAME|연애|상대를 부르는 방식으로 내가 가까워지는 모습을 알아봅니다.|애칭 테스트,커플 애칭,애칭 추천,커플 테스트
weekend-type|주말 유형 테스트|주말 유형|WEEKEND TYPE|성격|토요일 아침부터 일요일 밤까지 내가 주말을 쓰는 방식을 봅니다.|주말 테스트,주말 유형,휴식 유형 테스트
jamyae|잼얘 테스트|잼얘|FUN STORY|성격|재미있는 이야기를 꺼내는 방식으로 나의 대화 유형을 봅니다.|잼얘 테스트,잼얘 뜻,대화 유형 테스트,신조어 테스트
blind-date|소개팅 유형 테스트|소개팅 유형|BLIND DATE|연애|처음 만난 두 시간의 모습으로 소개팅에서의 내 매력을 봅니다.|소개팅 테스트,소개팅 유형,첫 만남 심리테스트
home-body|집순이 집돌이 테스트|집순이 집돌이|HOME BODY|성격|집에서 보내는 하루로 내가 집에서 채우는 것을 알아봅니다.|집순이 테스트,집돌이 테스트,집순이 유형
raeulla|라을라 테스트|라을라|DROWSY MOOD|마음건강|나른해지는 순간으로 내 몸과 마음이 쉬고 싶은 방식을 봅니다.|라을라 뜻,휴식 테스트,신조어 테스트,나른함
shy-love|애정 표현 테스트|애정 표현|SHY LOVE|연애|좋아하는데 말이 안 나오는 순간으로 표현이 막히는 이유를 봅니다.|애정 표현 테스트,표현 못하는 사람,연애 심리테스트
commute|출퇴근길 유형 테스트|출퇴근길|COMMUTE|직장|오가는 길에 하는 일로 내가 나만의 시간을 쓰는 방식을 봅니다.|출퇴근 테스트,지하철 유형,직장인 테스트
boss-type|상사 대처 유형 테스트|상사 대처|DEAR BOSS|직장|까다로운 상사 앞에서의 반응으로 나의 직장 생존 방식을 봅니다.|상사 테스트,상사 대처법,직장인 심리테스트
love-worry|연애 걱정 유형 테스트|연애 걱정|LOVE WORRY|연애|잘 지내다가도 불안해지는 순간으로 내 연애 걱정의 뿌리를 봅니다.|연애 불안 테스트,연애 걱정,연애 심리테스트
stress-food|스트레스 음식 테스트|스트레스 음식|STRESS FOOD|마음건강|지친 날 당기는 음식으로 지금 내 마음이 바라는 것을 봅니다.|스트레스 음식 테스트,매운 음식 심리,음식 심리테스트
take-the-l|L을 가져가 테스트|L을 가져가|TAKE THE L|성격|졌을 때 나오는 반응으로 내가 패배를 받아들이는 방식을 봅니다.|L을 가져가 뜻,승부욕 테스트,신조어 테스트
friend-or-love|우정과 사랑 사이 테스트|우정과 사랑|FRIEND OR LOVE|연애|친구인지 사랑인지 헷갈리는 순간에 내 마음의 기준을 찾습니다.|우정 사랑 테스트,남사친 여사친,친구에서 연인
group-chat|단톡방 유형 테스트|단톡방 유형|GROUP CHAT|성격|단체 대화방에서의 모습으로 내가 무리에서 맡는 역할을 봅니다.|단톡방 테스트,단톡방 유형,카톡 유형 테스트
coworker-type|직장 동료 유형 테스트|직장 동료|COWORKER|직장|함께 일하는 모습으로 동료가 보는 나는 어떤 사람인지 봅니다.|직장 동료 테스트,동료 유형,직장인 테스트
marriage-view|결혼 가치관 테스트|결혼 가치관|MARRIAGE VIEW|연애|함께 산다는 상상으로 내가 결혼에서 중요하게 보는 것을 찾습니다.|결혼 가치관 테스트,결혼 테스트,결혼 성향
screenshot|캡처 습관 테스트|캡처 습관|SCREENSHOT|성격|휴대폰에 쌓인 캡처 사진으로 내가 놓치기 싫은 것을 봅니다.|캡처 테스트,스크린샷 습관,휴대폰 심리테스트
bonus-month|13월의 월급 테스트|13월의 월급|BONUS MONTH|직장|뜻밖의 돈이 생겼을 때의 행동으로 돈을 대하는 내 마음을 봅니다.|13월의 월급 테스트,연말정산,돈 심리테스트
call-or-text|전화 문자 유형 테스트|전화 문자|CALL OR TEXT|성격|전화와 문자 중 편한 쪽으로 내가 거리를 두는 방식을 봅니다.|전화 공포증 테스트,콜포비아,연락 유형 테스트
shopping-cart|장바구니 유형 테스트|장바구니 유형|SHOPPING CART|성격|담아 두고 안 사는 물건으로 나의 욕심과 망설임을 봅니다.|장바구니 테스트,쇼핑 유형 테스트,소비 심리
taste-eye|안목 테스트|안목|GOOD EYE|성격|좋은 것을 고르는 순간으로 내 안목이 어디에서 빛나는지 봅니다.|안목 테스트,취향 테스트,센스 테스트
love-money|데이트 비용 테스트|데이트 비용|LOVE AND MONEY|연애|계산대 앞에서의 행동으로 연애할 때 내 돈 감각을 알아봅니다.|데이트 비용 테스트,더치페이,커플 심리테스트
travel-role|여행 역할 테스트|여행 역할|TRAVEL ROLE|성격|여행을 떠난 모습으로 일행 중 내가 맡는 역할을 찾습니다.|여행 유형 테스트,여행 스타일,여행 성향 테스트
just-try|일단 해봄 테스트|일단 해봄|JUST TRY|성격|처음 해 보는 일 앞에서 나오는 행동으로 도전 방식을 봅니다.|도전 테스트,실행력 테스트,해봄경제
love-animal|연애 동물 테스트|연애 동물|LOVE ANIMAL|연애|연애할 때의 나는 강아지·고양이·여우·곰 중 누구인지 봅니다.|연애 동물 테스트,동물상 테스트,연애 심리테스트
before-sleep|잠들기 전 유형 테스트|잠들기 전|BEFORE SLEEP|마음건강|불을 끈 뒤 30분의 모습으로 하루를 내려놓는 방식을 봅니다.|잠들기 전 테스트,수면 습관,잠 심리테스트
echo-chamber|에코챔버 테스트|에코챔버|ECHO CHAMBER|성격|생각이 다른 사람을 만났을 때의 반응으로 듣는 습관을 봅니다.|에코챔버 테스트,에코챔버 뜻,생각 유형 테스트
love-sulking|삐침 유형 테스트|삐침 유형|SULKING|연애|서운할 때 나오는 행동으로 내가 알아주길 바라는 것을 봅니다.|삐침 테스트,서운함 테스트,커플 심리테스트
king-angry|킹받는 포인트 테스트|킹받는 포인트|ANGRY POINT|성격|화가 나는 순간으로 내가 중요하게 지키는 것을 찾아봅니다.|킹받다 뜻,분노 테스트,화내는 유형 테스트
side-job|부업 유형 테스트|부업 유형|SIDE JOB|직장|퇴근 뒤에 해 보고 싶은 일로 나에게 맞는 부업 방식을 봅니다.|부업 테스트,N잡 유형,부업 추천 테스트
love-apology|사과 방식 테스트|사과 방식|APOLOGY|연애|미안하다고 말하는 모습으로 내 사과가 전해지는 방식을 봅니다.|사과 테스트,사과하는 법,커플 심리테스트
winter-mood|겨울 감성 테스트|겨울 감성|WINTER MOOD|마음건강|추운 날 끌리는 풍경으로 지금 내 마음의 온도를 알아봅니다.|겨울 심리테스트,겨울 감성 테스트,계절 심리테스트
job-change|이직 유형 테스트|이직 유형|JOB CHANGE|직장|그만두고 싶은 순간으로 내가 일에서 찾는 것을 알아봅니다.|이직 테스트,이직 고민,퇴사 테스트,직장인 테스트
first-date|첫 데이트 테스트|첫 데이트|FIRST DATE|연애|첫 데이트의 장면들로 상대가 기억할 내 모습을 찾아봅니다.|첫 데이트 테스트,첫 데이트,연애 심리테스트
praise-reaction|칭찬 반응 테스트|칭찬 반응|PRAISE|성격|칭찬을 들었을 때의 반응으로 내가 나를 보는 시선을 봅니다.|칭찬 테스트,칭찬 반응 유형,자존감 심리테스트
subscription|구독 습관 테스트|구독 습관|SUBSCRIPTION|성격|매달 나가는 구독으로 내가 편안함을 사는 방식을 봅니다.|구독 테스트,구독 서비스 유형,소비 습관 테스트
secret-keeper|비밀 유형 테스트|비밀 유형|SECRET KEEPER|성격|비밀을 듣고 난 뒤의 행동으로 내가 믿음을 지키는 방식을 봅니다.|비밀 테스트,입 무거운 사람,비밀 심리테스트
compare-mind|비교하는 마음 테스트|비교하는 마음|COMPARE|마음건강|남과 나를 견주는 순간으로 내 마음이 흔들리는 자리를 봅니다.|비교 심리테스트,자존감 테스트,SNS 비교
save-only|저장만 하는 사람 테스트|저장만 하는 사람|SAVE ONLY|성격|저장만 하고 안 보는 것들로 내가 되고 싶은 모습을 찾습니다.|저장 습관 테스트,저장인류,디지털 정리
couple-fight|커플 싸움 원인 테스트|커플 싸움 원인|COUPLE FIGHT|연애|자꾸 다투는 장면으로 우리가 부딪히는 진짜 이유를 찾습니다.|커플 싸움 테스트,커플 테스트,연인 다툼 이유
comfort-style|위로 방식 테스트|위로 방식|COMFORT|마음건강|힘든 사람 곁에서의 행동으로 내가 건네는 위로의 모양을 봅니다.|위로 테스트,위로하는 법,공감 테스트
chugumi|추구미 테스트|추구미|MY CHUGUMI|성격|닮고 싶은 분위기로 내가 되고 싶은 나의 모습을 찾아봅니다.|추구미 테스트,추구미 뜻,분위기 테스트
why-single|솔로 이유 테스트|솔로 이유|WHY SINGLE|연애|혼자인 지금의 모습으로 내 연애가 시작되는 때를 알아봅니다.|솔로 테스트,왜 솔로일까,연애 심리테스트
tear-button|눈물 버튼 테스트|눈물 버튼|TEAR BUTTON|마음건강|눈물이 나는 장면으로 내 마음 가장 여린 곳을 찾아봅니다.|눈물 버튼 테스트,눈물 심리테스트,감성 테스트
human-edge|AI가 못 따라 할 나 테스트|AI가 못 하는 나|HUMAN EDGE|성격|AI가 흉내 내기 어려운 나만의 사람다움을 12문항으로 찾습니다.|AI 심리테스트,휴먼엣지,강점 테스트
future-couple|10년 뒤 우리 테스트|10년 뒤 우리|FUTURE US|연애|오래 만난 우리를 상상하며 내가 꿈꾸는 사이를 알아봅니다.|10년 뒤 우리,커플 테스트,커플 심리테스트
`;

const DAY = 86_400_000;
/** 하루 3개로 이미 공개된 앞 10줄 */
const FIRST_COUNT = 10;
const FIRST_SLOTS = ["07:30", "12:30", "18:30"];
const FIRST_START = Date.parse("2026-12-25T00:00:00+09:00");
/** 그다음부터 하루 1개 */
const DAILY_START = Date.parse("2026-12-29T00:00:00+09:00");
/** 때를 놓치면 어색한 연말·새해·겨울 주제. 이 순서로 12-29 부터 하루 하나씩 먼저 나간다 */
const SEASONAL = [
  "year-regret", "word-of-2026", "countdown",
  "new-year-morning", "first-text", "new-year-wish", "jaksim", "red-sheep", "diary-style",
  "winter-mood", "bonus-month",
];
const seoulDate = (ms: number) => new Date(ms + 9 * 3_600_000).toISOString().slice(0, 10);
const LOOK: Record<string, { icons: string[]; colors: string[] }> = {
  성격: { icons: ["✦", "◈", "●", "◐", "✎", "▣"], colors: ["#5b7fb5", "#c98743", "#7a6ab8", "#4f8a78", "#c4617d", "#8a6f56"] },
  연애: { icons: ["♡", "♥", "∞", "❀"], colors: ["#d1708c", "#b8658f", "#d97a62", "#8d6fc0"] },
  마음건강: { icons: ["☾", "○", "❋"], colors: ["#5f8f86", "#6a7fb0", "#a07a9c"] },
  직장: { icons: ["▤", "◆", "△"], colors: ["#44749c", "#5d7a68", "#a5713f"] },
};

export type ScheduledMeta = TestMeta & { publishAt: string };

/** 예약 전체(미공개 포함). 화면에서는 쓰지 않고 lib/test-meta.ts 가 공개된 것만 가져간다 */
const ROWS = TABLE.trim().split("\n");
const laterSlugs = ROWS.slice(FIRST_COUNT).map((line) => line.split("|")[0]);
const DAILY_ORDER = [...SEASONAL, ...laterSlugs.filter((slug) => !SEASONAL.includes(slug))];
const publishTime = (slug: string, i: number) =>
  i < FIRST_COUNT
    ? `${seoulDate(FIRST_START + Math.floor(i / 3) * DAY)}T${FIRST_SLOTS[i % 3]}:00+09:00`
    : `${seoulDate(DAILY_START + DAILY_ORDER.indexOf(slug) * DAY)}T12:30:00+09:00`;

export const allScheduledMeta: ScheduledMeta[] = ROWS.map((line, i) => {
  const [slug, title, shortTitle, eyebrow, category, description, keywords] = line.split("|");
  const look = LOOK[category];
  return {
    slug, title, shortTitle, eyebrow, description,
    category: category as TestCategory,
    icon: look.icons[i % look.icons.length],
    color: look.colors[i % look.colors.length],
    keywords: keywords.split(","),
    questionCount: 12,
    duration: "약 2분",
    publishAt: publishTime(slug, i),
  };
});

/**
 * 빌드 시각. next.config.ts 와 scripts/build-pages.sh 가 값을 박아 넣는다.
 * 브라우저에서 Date.now() 를 쓰면 아직 빌드되지 않은 테스트가 목록에 떠서 404 로 이어지므로 쓰지 않는다.
 */
function buildNow(): number {
  try {
    const v = Number(process.env.NEXT_PUBLIC_BUILD_NOW);
    if (v > 0) return v;
  } catch {
    /* process 가 없는 환경 */
  }
  return Date.now();
}
const BUILD_NOW = buildNow();

export const isReleased = (meta: { publishAt: string }, now: number = BUILD_NOW) => Date.parse(meta.publishAt) <= now;
export const releasedMeta: ScheduledMeta[] = allScheduledMeta.filter((meta) => isReleased(meta));
