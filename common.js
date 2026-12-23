// 복싱과 헬스 계획 검사가 같이 쓴다. PRIVATE은 공개 파일에 쓰면 안 되는 말, planToday는 한국 날짜
const PRIVATE=/@|https?:|www\.|\d\s?(kg|킬로|kcal)|심박|수술|병원|의사|진료|진단|부상|처방|통증|피로|컨디션|몸 ?상태|지난번|지난주|어제|그제|지쳤|아팠|아파서|다쳤|다쳐서|나았|회복|\d{4}/i;
const planToday=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
