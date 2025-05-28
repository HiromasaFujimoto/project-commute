import Layout from "../components/Layout";
import React, { useState, useMemo } from "react";
import {
  getCalendarMatrix,
  getHolidayName,
  isHoliday,
} from "../utils/calendar";
import IconButton from "@mui/material/IconButton";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Button from "@mui/material/Button"; // 追加

const CommuteCost = () => {
  // 現在の表示月（形式: YYYY-MM）
  const [year, setYear] = useState(2025);
  const [month, setMonth] = useState(5);
  const matrix = getCalendarMatrix(year, month);

  const [fare, setFare] = useState(0); // 片道料金の状態を追加
  const [editingFare, setEditingFare] = useState(false); // 編集モード
  const [inputFare, setInputFare] = useState(fare); // 入力用
  const [showConfirm, setShowConfirm] = useState(false); // 確認ポップアップ表示
  const [showResult, setShowResult] = useState(false);
  const [resultText, setResultText] = useState("");

  const [selectedDaysA, setSelectedDaysA] = useState<number[]>([]);
  const [selectedDaysB, setSelectedDaysB] = useState<number[]>([]);

  const totalWorkDays = selectedDaysA.length + selectedDaysB.length;
  const total = fare * totalWorkDays;

  const dateObj = new Date(2025, 4, 5);
  const dateObj2 = new Date(2025, 4, 8);
  console.log(dateObj); // 祝日名を取得
  console.log(dateObj2); // 祝日名を取得
  console.log(isHoliday(dateObj));
  console.log(isHoliday(dateObj2));

  const goToPreviousMonth = () => {
    if (month === 1) {
      setYear((prev) => prev - 1);
      setMonth(12);
    } else {
      setMonth((prev) => prev - 1);
    }
  };

  const goToNextMonth = () => {
    if (month === 12) {
      setYear((prev) => prev + 1);
      setMonth(1);
    } else {
      setMonth((prev) => prev + 1);
    }
  };

  // 表に表示する
  return (
    <Layout title="通勤費簡略化ツール">
      <div className="calendar-header">
        <IconButton onClick={goToPreviousMonth} size="large">
          <ChevronLeftIcon />
        </IconButton>
        <span>
          {year}年{month}月
        </span>
        <IconButton onClick={goToNextMonth} size="large">
          <ChevronRightIcon />
        </IconButton>
      </div>
      <div>
        <div className="fare-input">
          <label>
            片道料金：
            {editingFare ? (
              <>
                <input
                  type="number"
                  value={inputFare}
                  onChange={(e) => setInputFare(Number(e.target.value))}
                  style={{ width: "80px", marginLeft: "8px" }}
                />
                円
                <Button
                  variant="contained"
                  color="primary"
                  style={{ marginLeft: "8px" }}
                  onClick={() => setShowConfirm(true)}
                >
                  保存
                </Button>
                {showConfirm && (
                  <div
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      width: "100vw",
                      height: "100vh",
                      background: "rgba(0,0,0,0.3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      zIndex: 1000,
                    }}
                  >
                    <div
                      style={{
                        background: "white",
                        padding: "32px",
                        borderRadius: "8px",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                        minWidth: "300px",
                        textAlign: "center",
                      }}
                    >
                      <div style={{ marginBottom: "24px" }}>
                        以下の金額を登録しますがよろしかったですか？
                        <br />
                        <span style={{ fontWeight: "bold", fontSize: "1.2em" }}>
                          {inputFare} 円
                        </span>
                      </div>
                      <Button
                        variant="contained"
                        color="primary"
                        style={{ marginRight: "16px" }}
                        onClick={() => {
                          setFare(inputFare);
                          setEditingFare(false);
                          setShowConfirm(false);
                        }}
                      >
                        はい
                      </Button>
                      <Button
                        variant="outlined"
                        color="primary"
                        onClick={() => setShowConfirm(false)}
                      >
                        いいえ
                      </Button>
                    </div>
                  </div>
                )}
                <Button
                  variant="outlined"
                  color="primary"
                  style={{ marginLeft: "4px" }}
                  onClick={() => {
                    setInputFare(fare);
                    setEditingFare(false);
                  }}
                >
                  キャンセル
                </Button>
              </>
            ) : (
              <>
                <input
                  type="text"
                  value={fare}
                  readOnly
                  style={{ width: "80px", marginLeft: "8px" }}
                />
                円
                <Button
                  variant="contained"
                  color="primary"
                  style={{ marginLeft: "8px" }}
                  onClick={() => setEditingFare(true)}
                >
                  編集
                </Button>
              </>
            )}
          </label>
        </div>
        <div className="fare-input">
          <label>
            合計料金：
            <input
              type="text"
              value={total}
              readOnly
              style={{ width: "120px", marginLeft: "8px" }}
            />
            円
          </label>
        </div>
      </div>
      <div className="calendar-wrapper">
        <CalendarSection
          title="出勤＜自宅→オフィス＞"
          year={year}
          month={month}
          selectedDays={selectedDaysA}
          setSelectedDays={setSelectedDaysA}
        />
        <CalendarSection
          title="退勤＜オフィス→自宅＞"
          year={year}
          month={month}
          selectedDays={selectedDaysB}
          setSelectedDays={setSelectedDaysB}
        />
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "24px",
          marginTop: "32px",
        }}
      >
        <Button
          variant="contained"
          color="success"
          style={{ padding: "12px 32px", fontSize: "1.1rem" }}
          onClick={() => {
            // 片道・往復の計算
            const setA = new Set(selectedDaysA);
            const setB = new Set(selectedDaysB);

            const allDays = Array.from(
              new Set([...selectedDaysA, ...selectedDaysB])
            ).sort((a, b) => a - b);

            const oneWayDays: number[] = [];
            const roundTripDays: number[] = [];

            allDays.forEach((day) => {
              if (setA.has(day) && setB.has(day)) {
                roundTripDays.push(day);
              } else {
                oneWayDays.push(day);
              }
            });

            const result =
              `片道:${oneWayDays.length}日分\n出勤日:${
                oneWayDays.join(",") || "-"
              }\n\n` +
              `往復:${roundTripDays.length}日分\n出勤日:${
                roundTripDays.join(",") || "-"
              }`;

            setResultText(result);
            setShowResult(true);
          }}
        >
          登録・出力
        </Button>
      </div>
      {showResult && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
          }}
        >
          <div
            style={{
              background: "white",
              padding: "32px",
              borderRadius: "8px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
              minWidth: "350px",
              textAlign: "left",
              position: "relative",
              flexDirection: "column",
              alignItems: "center",
              gap: "24px",
            }}
          >
            {/* 片道・往復部分 */}
            <div
              style={{
                whiteSpace: "pre-line",
                fontSize: "1.1em",
                marginBottom: "16px",
              }}
            >
              {(() => {
                // 片道・往復テキストのみ
                const setA = new Set(selectedDaysA);
                const setB = new Set(selectedDaysB);
                const allDays = Array.from(
                  new Set([...selectedDaysA, ...selectedDaysB])
                ).sort((a, b) => a - b);
                const oneWayDays: number[] = [];
                const roundTripDays: number[] = [];
                allDays.forEach((day) => {
                  if (setA.has(day) && setB.has(day)) {
                    roundTripDays.push(day);
                  } else {
                    oneWayDays.push(day);
                  }
                });
                return (
                  `片道:${oneWayDays.length}日分\n出勤日:${
                    oneWayDays.join(",") || "-"
                  }\n\n` +
                  `往復:${roundTripDays.length}日分\n出勤日:${
                    roundTripDays.join(",") || "-"
                  }`
                );
              })()}
            </div>
            <Button
              variant="contained"
              color="secondary"
              style={{
                height: "36px",
                padding: "0 16px",
                fontSize: "1rem",
                marginBottom: "16px",
              }}
              onClick={() => {
                // 片道・往復テキストのみコピー
                const setA = new Set(selectedDaysA);
                const setB = new Set(selectedDaysB);
                const allDays = Array.from(
                  new Set([...selectedDaysA, ...selectedDaysB])
                ).sort((a, b) => a - b);
                const oneWayDays: number[] = [];
                const roundTripDays: number[] = [];
                allDays.forEach((day) => {
                  if (setA.has(day) && setB.has(day)) {
                    roundTripDays.push(day);
                  } else {
                    oneWayDays.push(day);
                  }
                });
                const text =
                  `片道:${oneWayDays.length}日分\n出勤日:${
                    oneWayDays.join(",") || "-"
                  }\n\n` +
                  `往復:${roundTripDays.length}日分\n出勤日:${
                    roundTripDays.join(",") || "-"
                  }`;
                navigator.clipboard.writeText(text);
                alert("コピーしました");
              }}
            >
              片道・往復をコピー
            </Button>

            {/* 合計金額部分 */}
            <div
              style={{
                fontSize: "1.1em",
                marginBottom: "8px",
              }}
            >
              合計金額: {total} 円
            </div>
            <Button
              variant="contained"
              color="info"
              style={{
                height: "36px",
                padding: "0 16px",
                fontSize: "1rem",
                marginBottom: "16px",
              }}
              onClick={() => {
                navigator.clipboard.writeText(String(total));
                alert("コピーしました");
              }}
            >
              合計金額をコピー
            </Button>

            {/* 戻る・MoneyForwardボタン */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "16px",
                marginTop: "16px",
              }}
            >
              <Button
                variant="outlined"
                color="primary"
                style={{
                  height: "40px",
                  padding: "0 16px",
                  fontSize: "1rem",
                }}
                onClick={() => setShowResult(false)}
              >
                戻る
              </Button>
              <Button
                variant="contained"
                color="warning"
                style={{
                  height: "40px",
                  padding: "0 16px",
                  fontSize: "1rem",
                  textDecoration: "none",
                }}
                href="https://expense.moneyforward.com/expense_reports"
                target="_blank"
                rel="noopener noreferrer"
                // MUI Buttonの大文字化を解除
                sx={{ textTransform: "none" }}
              >
                MoneyForward勤怠へ
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};
const CalendarSection = ({
  title,
  year,
  month,
  selectedDays,
  setSelectedDays,
}: {
  title: string;
  year: number;
  month: number;
  selectedDays: number[];
  setSelectedDays: React.Dispatch<React.SetStateAction<number[]>>;
}) => {
  const matrix = getCalendarMatrix(year, month);

  const handleClick = (date: number | null) => {
    if (!date) return;
    setSelectedDays((prev) =>
      prev.includes(date) ? prev.filter((d) => d !== date) : [...prev, date]
    );
  };

  return (
    <div>
      <h3>{title}</h3>
      <table>
        <thead>
          <tr>
            {["日", "月", "火", "水", "木", "金", "土"].map((day) => (
              <th key={day}>{day}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((week, i) => (
            <tr key={i}>
              {week.map((date, j) => {
                const isSunday = j === 0;
                const isSaturday = j === 6;
                // 祝日判定
                let isHolidayCell = false;
                if (date) {
                  const dateObj = new Date(year, month - 1, date);
                  isHolidayCell = isHoliday(dateObj);
                }
                const isSelected = date ? selectedDays.includes(date) : false;

                return (
                  <td
                    key={j}
                    className={
                      (isSunday ? "sunday " : "") +
                      (isSaturday ? "saturday " : "") +
                      (isHolidayCell ? "holiday " : "") +
                      (isSelected ? "selected" : "")
                    }
                    style={{
                      cursor: date ? "pointer" : "default",
                      // backgroundColor: isHolidayCell
                      //   ? "#ffebee" // 祝日なら薄い赤
                      //   : undefined,
                    }}
                    onClick={() => handleClick(date)}
                  >
                    {date ?? ""}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CommuteCost;
