// 다양한 console 메서드를 사용하는 예제

console.log("이것은 일반적인 로그 메시지입니다.");  // 기본 로그 메시지

// 변수 값 출력
let name = "Alice";
let age = 25;
console.log("이름: %s, 나이: %d", name, age);  // 문자열 및 숫자 포맷팅

// 오류 메시지 출력
console.error("이것은 에러 메시지입니다!");

// 경고 메시지 출력
console.warn("이것은 경고 메시지입니다!");

// 정보 메시지 출력
console.info("이것은 정보 메시지입니다!");

// 객체를 테이블 형식으로 출력
let people = [
    { name: "Alice", age: 25 },
    { name: "Bob", age: 30 },
    { name: "Charlie", age: 35 }
];
console.table(people);  // 객체 배열을 테이블로 출력

// 시간 측정 시작
console.time("Timer");

// 복잡한 계산
let result = 0;
for (let i = 0; i < 1000000; i++) {
    result += i;
}

// 시간 측정 종료
console.timeEnd("Timer");  // "Timer"의 시간 측정 결과 출력

// 그룹화된 로그 메시지
console.group("로그 그룹 1");
console.log("첫 번째 메시지");
console.log("두 번째 메시지");
console.groupEnd();

// 그룹을 중첩하여 사용
console.group("외부 그룹");
console.log("외부 그룹 메시지");
console.group("내부 그룹");
console.log("내부 그룹 메시지");
console.groupEnd();
console.groupEnd();

// 조건에 따라 메시지 출력
let isAdult = age >= 18;
console.assert(isAdult, "사용자는 성인이 아닙니다!");

// 추적 스택 출력
function outerFunction() {
    innerFunction();
}

function innerFunction() {
    console.trace("스택 추적");
}

outerFunction();