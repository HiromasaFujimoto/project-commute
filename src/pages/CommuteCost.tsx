import Layout from "../components/Layout";
import React, { useState, useEffect, useMemo, use } from "react";
import { getCalendarMatrix, isHoliday } from "../utils/calendar";
import IconButton from "@mui/material/IconButton";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Button from "@mui/material/Button"; // 追加
import axios from "axios";
import warningData from "../assets/warning_mark.png";

interface EditDate {
  //この型に変更されたかどうかの情報を入れていく
  date: string; // 日付（YYYY-MM-DD形式）
  editFlag: boolean; // 編集フラグ
  removed?: boolean; // 削除フラグ（オプション）
}

const CommuteCost = () => {
  // 現在の表示月（形式: YYYY-MM）
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const matrix = getCalendarMatrix(year, month);

  // const [fare, setFare] = useState(0); // 片道料金の状態を追加
  // 片道料金 state
const [fare, setFare] = useState<number>(() => {
  const saved = localStorage.getItem("oneWayFare");
  return saved ? Number(saved) : 0;
});

  const [showResult, setShowResult] = useState(false);
  const [resultText, setResultText] = useState("");

  const [originalDataMap, setOriginalDataMap] = useState<
    Record<string, { movement_type: number; memo?: string }[]>
  >({}); // 元データを保持するマップ

  const [workDates1, setWorkDates1] = useState<EditDate[]>([]); // 出勤日（movement_type = 1）ここをEditDateにする
  const [workDates4, setWorkDates4] = useState<EditDate[]>([]); // 退勤日（movement_type = 4）
  const dateObjs1 = workDates1
    .filter((d) => !d.removed)
    .map((d) => new Date(d.date));
  const dateObjs4 = workDates4
    .filter((d) => !d.removed)
    .map((d) => new Date(d.date));

  const days1 = dateObjs1.map((d) => d.getDate());
  const days4 = dateObjs4.map((d) => d.getDate());

  const [expanded, setExpanded] = useState(true);
  const expandedState = { expanded, setExpanded };

  const [total, setTotal] = useState(0); // 合計金額の状態を追加

  const [cachedEdits, setCachedEdits] = useState({});
  const LOCAL_STORAGE_KEY = "commuteEdits";
 

  const updateAndSaveEdits = (
    year: number,
    month: number,
    workDates1: EditDate[],
    workDates4: EditDate[]
  ) => {
    const key = `${year}-${String(month).padStart(2, "0")}`;
    const newCache = {
      ...JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "{}"),
      [key]: { workDates1, workDates4 },
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newCache));
    setCachedEdits(newCache);
  };

  // 追加：編集中の状態を常にキャッシュ
useEffect(() => {
  updateAndSaveEdits(year, month, workDates1, workDates4);
}, [year, month, workDates1, workDates4]);


  const dateObj = new Date(2025, 4, 5);
  const dateObj2 = new Date(2025, 4, 8);

  const goToPreviousMonth = () => {
    if (month === 1) {
      setYear((prev) => prev - 1);
      setMonth(12);
    } else {
      setMonth((prev) => prev - 1);
    }
  };
  //翌月のカレンダーを表示
  const goToNextMonth = () => {
    if (month === 12) {
      setYear((prev) => prev + 1);
      setMonth(1);
    } else {
      setMonth((prev) => prev + 1);
    }
  };
  
  // CommuteCost コンポーネント内に追加
  const handleRegister = async () => {
    let requests = [];

    const getMovementDataForDate = (targetDate: string) => {
      const original = originalDataMap[targetDate] || [];
      const updatedMovements = [...original];
      let moves = [];

      console.log("updatedMovements:", updatedMovements);
      // ==== 出勤 side ====
      if (workDates1.some((d) => d.date === targetDate && d.editFlag)) {
        if (workDates1.some((d) => d.date === targetDate && !d.removed)) {
          // ON： movement_type 1
          if (updatedMovements.length > 0) {
            const firstIndex = 0;

            if (
              [0, 2, 3, 15].includes(updatedMovements[firstIndex].movement_type)
            ) {
              updatedMovements[firstIndex].movement_type = 1;
            }
          } else {
            updatedMovements.unshift({ movement_type: 1 });

            
          }
        } else if (workDates1.some((d) => d.date === targetDate && d.removed)) {
          // OFF → movement_type:1 を削除
          const index = updatedMovements.findIndex(
            (m) => m.movement_type === 1
          );
          if (index !== -1) {
            if (updatedMovements.length === 1) {
              // [1] だけの場合 → 配列ごと空にする
              updatedMovements.length = 0;
            } else {
              // それ以外 → 1 → 0 に置換
              updatedMovements[index].movement_type = 0;
            }
          }
        }
      }

      // ==== 退勤 side ====
      if (workDates4.some((d) => d.date === targetDate && d.editFlag)) {
        if (workDates4.some((d) => d.date === targetDate && !d.removed)) {
          // ON
          const has4 = updatedMovements.some((m) => m.movement_type === 4);

          if (updatedMovements.length === 0) {
            // 元データ空 → 0,4
            updatedMovements.push({ movement_type: 0 });
            updatedMovements.push({ movement_type: 4 });
          } else {
            const lastIndex = updatedMovements.length - 1;
            const lastMovementType = updatedMovements[lastIndex].movement_type;

            if (lastMovementType === 7 || lastMovementType === 11) {
              // 7,11 → 4 に変更
              updatedMovements[lastIndex].movement_type = 4;
            } else if (lastMovementType === 15) {
              // 15 → 0 に変更＋ 4 を追加
              updatedMovements[lastIndex].movement_type = 0;
              updatedMovements.push({ movement_type: 4 });
            } else {
              // それ以外 → 4 がなければ追加
              if (!has4) {
                updatedMovements.push({ movement_type: 4 });
              }
            }
          }
        } else if (workDates4.some((d) => d.date === targetDate && d.removed)) {
          // OFF → movement_type:4 を削除
          const index4 = updatedMovements.findIndex(
            (m) => m.movement_type === 4
          );
          if (index4 !== -1) {
            updatedMovements.splice(index4, 1);
          }
        }
      }

      moves = [...updatedMovements];
      return moves;
    };

    // 「変更フラグ true」のデータのみ
    const editedDates1 = workDates1
      .filter((d) => d.editFlag)
      .map((d) => d.date);
    const editedDates4 = workDates4
      .filter((d) => d.editFlag)
      .map((d) => d.date);

    const allEditedDates = Array.from(
      new Set([...editedDates1, ...editedDates4])
    );

    console.log("変更された日付:", getMovementDataForDate("2025-05-05"));
    const requestList = allEditedDates.map((targetDate) => ({
      userId: "hiromasa.fujimoto@regrit-p.com",
      workDate: new Date(targetDate).toISOString(),
      movementData: getMovementDataForDate(targetDate),
      updateUser: "hiromasa.fujimoto@regrit-p.com",
      updateDate: new Date().toISOString(),
    }));

    // if (requestList.length === 0) {
    //   alert("変更されたデータがありません");
    //   return;
    // }

    requests.push(
      axios.post("http://localhost:8080/api/commute-cost/register", requestList)
    );

    // console.log("リクエストデータ:", JSON.stringify(requestList, null, 2));
    // console.log("リクエスト",requestList)
    try {
      await Promise.all(requests);
      alert("登録に成功しました！");

      // 成功後 originalDataMap を再取得する
      axios
        .get("http://localhost:8080/api/commute-cost/list", {
          params: {
            userid: "hiromasa.fujimoto@regrit-p.com",//メールアドレスをのものに指定してUATテストを実施
            year,
            month,
          },
        })
        .then((res) => {
          const dates1: EditDate[] = [];
          const dates4: EditDate[] = [];
          const originalMap: Record<
            string,
            { movement_type: number; memo?: string }[]
          > = {};
          res.data.forEach(
            (item: { work_date: string; movement_data: string }) => {
              // console.log("APIレスポンス:", res.data);
              try {
                const parsedList = JSON.parse(item.movement_data);
                originalMap[item.work_date] = parsedList;

                // console.log("パースリスト", parsedList);
                parsedList.forEach((entry: any) => {
                  if (entry.movement_type === 1) {
                    dates1.push({
                      date: item.work_date,
                      editFlag: false,
                      removed: false,
                    });
                  }
                  if (entry.movement_type === 4) {
                    dates4.push({
                      date: item.work_date,
                      editFlag: false,
                      removed: false,
                    });
                  }
                });
              } catch (e) {
                console.error("JSON parse失敗:", e);
              }
            }
          );

          setWorkDates1(dates1);
          setWorkDates4(dates4);
          setOriginalDataMap(originalMap); // 更新

          // ★ 登録後は editFlag をリセットした配列で state を更新
          const reset1 = dates1.map(d => ({ ...d, editFlag: false }));
          const reset4 = dates4.map(d => ({ ...d, editFlag: false }));
          setWorkDates1(reset1);
          setWorkDates4(reset4);

          // ★ 同時にローカルキャッシュも更新
          updateAndSaveEdits(year, month, reset1, reset4);
        });

      setShowResult(true);
    } catch (error) {
      console.error("登録失敗", error);
      alert("登録に失敗しました！");
      setShowResult(false);
    }
  };
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setCachedEdits(parsed);

        const key = `${year}-${String(month).padStart(2, "0")}`;
        if (parsed[key]) {
          setWorkDates1(parsed[key].workDates1 || []);
          setWorkDates4(parsed[key].workDates4 || []);
        }
      } catch (e) {
        console.error("ローカルストレージ読み込み失敗:", e);
      }
    }
  }, []);

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/commute-cost/list", {
        params: {
          userid: "hiromasa.fujimoto@regrit-p.com",//メールアドレスを藤本のものに指定してUATテストを実施
          year,
          month,
        },
      })
      .then((res) => {
        const key = `${year}-${String(month).padStart(2, "0")}`;
        const allCache = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "{}");
        const cached = allCache[key] as { workDates1?: EditDate[]; workDates4?: EditDate[] } | undefined;

        const mergeEdits = (api: EditDate[], cache?: EditDate[]) => {
        if (!cache) return api;
        const map = new Map(api.map(d => [d.date, d]));
        cache.forEach(d => map.set(d.date, d)); // 同日付はキャッシュ優先
        return Array.from(map.values());
        };
        const dates1: EditDate[] = [];
        const dates4: EditDate[] = [];
        const originalMap: Record<
          string,
          { movement_type: number; memo?: string }[]
        > = {};
        res.data.forEach(
          (item: { work_date: string; movement_data: string }) => {
            try {
              const parsedList = JSON.parse(item.movement_data);

              // console.log(parsedList);
              originalMap[item.work_date] = parsedList;

              parsedList.forEach((entry: any) => {
                if (entry.movement_type === 1) {
                  // console.log("出勤日（1）:", item.work_date);

                  dates1.push({
                    date: item.work_date,
                    editFlag: false,
                    removed: false,
                  });
                }
                if (entry.movement_type === 4) {
                  // console.log("退勤日（4）:", item.work_date);
                  dates4.push({
                    date: item.work_date,
                    editFlag: false,
                    removed: false,
                  });
                }
              });
            } catch (e) {
              console.error("JSON parse失敗:", e);
            }
          }
        );
        // ↓ 元の setWorkDates1/4 の前にこの2行を入れる
        const merged1 = mergeEdits(dates1, cached?.workDates1);
        const merged4 = mergeEdits(dates4, cached?.workDates4);

        setWorkDates1(merged1);
        setWorkDates4(merged4);
        setOriginalDataMap(originalMap);

        // console.log("出勤日リスト（1）:", dates1);//ここのデータが入ってるか確認する
        // console.log("退勤日リスト（4）:", dates4);
        // console.log("originalMap:", originalMap);
      })
      .catch((err) => {
        console.error("API失敗", err);
        setShowResult(false);
        alert("データの取得に失敗しました。");
      });
  }, [year, month]);

  useEffect(() => {
    const totalWorkDays = days1.length + days4.length;
    if (totalWorkDays === 0) {
      setTotal(0);
    } else {
      setTotal(fare * totalWorkDays);
    }
  }, [fare, days1.length, days4.length]);

  // fare が変わるたびに保存
useEffect(() => {
  localStorage.setItem("oneWayFare", String(fare));
}, [fare]);

  return (
    <Layout title="通勤費簡略化ツール">
      <div className="calendar-header">
        <IconButton onClick={goToPreviousMonth} size="large">
          <ChevronLeftIcon />
        </IconButton>
        <span 
        // className="calendar-title"
          style={{ fontWeight: "bold", fontSize: "1.3rem", marginTop: "8px" }}
        >
          {year}年{month}月
        </span>
        {(month != today.getMonth() + 1 && year === today.getFullYear()) ? (
        <IconButton onClick={goToNextMonth} size="large">
          <ChevronRightIcon />
        </IconButton>):(
          //右矢印を出さない月でも列幅を維持する
          <span className="calendar-right-spacer"/>)}
      </div>

      <div>
        
        <div className="fare-input" style={{ height: "10px", margin:"50px 0 15px 0", textAlign:"right" }}>
          <label>
            <span className="fare-label">片道料金：</span>
            <input
              type="number"
              value={fare}
              onChange={(e) => {
                if (isNaN(Number(e.target.value))) {
                  alert("数値を入力してください");
                  setFare(0);
                  return;
                }
                setFare(Number(e.target.value));
              }}
              style={{ width: "80px" }}
            />
              <span>円</span>
          </label>
        </div>
        <div className="fare-input" style={{ height: "10px" }}>
          <label>
            合計料金：
            <input
              type="number"
              value={total}
              readOnly
              className="total-fare-input"
              style={{ width: "80px", marginLeft: "8px" }}
            />
            円
          </label>
        </div>
      </div>

 <div
  style={{
    backgroundColor: "#FFF3CD",
    border: "1px solid #FFEEBA",
    padding: "10px",
    borderRadius: "6px",
    color: "#856404",
    maxWidth: "600px",
    margin: "0 auto",
  }}
>
  ⚠️ <strong>注意：</strong>
  その日を未選択（白色）のまま「登録・出力」を押すと、
  カレンダーのメモは<strong>削除されます</strong>。
</div>



      <div className="calendar-wrapper">
        <CalendarSection
          title="出勤"
          year={year}
          month={month}
          workDates={workDates1} // 出勤日（movement_type = 1）
          setWorkDates={setWorkDates1} // 出勤日（movement_type = 1）を更新するための関数
          originalDataMap={originalDataMap} // ← 追加
          movementType={1}//←追加
        />
        <CalendarSection
          title="退勤"
          year={year}
          month={month}
          workDates={workDates4} // 出勤日（movement_type = 4）
          setWorkDates={setWorkDates4} // 出勤日（movement_type = 4）を更新するための関数
          originalDataMap={originalDataMap} // ← 追加
          movementType={4}//←追加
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
          color="primary"
          style={{ padding: "12px 32px", fontSize: "1.1rem" }}
          onClick={() => {
            // const latestDays1 = workDates1
            //   .filter((d) => !d.removed)
            //   .map((d) => new Date(d.date).getDate());
            // const latestDays4 = workDates4
            //   .filter((d) => !d.removed)
            //   .map((d) => new Date(d.date).getDate());

            // 登録ボタンがクリックされたときの処理
            handleRegister();

            // 片道・往復の計算
            const setA = new Set(days1);
            const setB = new Set(days4);

            const allDays = Array.from(new Set([...days1, ...days4])).sort(
              (a, b) => a - b
            );

            const oneWayDays: number[] = [];
            const roundTripDays: number[] = [];

            allDays.forEach((day) => {
              if (setA.has(day) && setB.has(day)) {
                roundTripDays.push(day);
              } else {
                oneWayDays.push(day);
              }
            });
            if (oneWayDays.length === 0) {
              const result = `往復:${roundTripDays.length}日分\n出勤日:${
                roundTripDays.join(",") || "-"
              }`;

              setResultText(result);
              setShowResult(true);
            } else {
              const result =
                `片道:${oneWayDays.length}日分\n出勤日:${
                  oneWayDays.join(",") || "-"
                }\n\n` +
                `往復:${roundTripDays.length}日分\n出勤日:${
                  roundTripDays.join(",") || "-"
                }`;

              setResultText(result);
              // setShowResult(true);
            }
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
            background: "rgba(0, 0, 0, 0.3)",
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
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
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
                const setA = new Set(days1);
                const setB = new Set(days4);
                const allDays = Array.from(new Set([...days1, ...days4])).sort(
                  (a, b) => a - b
                );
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
              color="primary"
              style={{
                height: "36px",
                padding: "0 16px",
                fontSize: "1rem",
                marginBottom: "16px",
              }}
              onClick={() => {
                // 片道・往復テキストのみコピー
                const setA = new Set(days1);
                const setB = new Set(days4);
                const allDays = Array.from(new Set([...days1, ...days4])).sort(
                  (a, b) => a - b
                );
                const oneWayDays: number[] = [];
                const roundTripDays: number[] = [];
                allDays.forEach((day) => {
                  if (setA.has(day) && setB.has(day)) {
                    roundTripDays.push(day);
                  } else {
                    oneWayDays.push(day);
                  }
                });
                if (oneWayDays.length === 0) {
                  const text = `往復:${roundTripDays.length}日分\n出勤日:${
                    roundTripDays.join(",") || "-"
                  }`;
                  navigator.clipboard.writeText(text);
                  alert("コピーしました");
                } else if (roundTripDays.length === 0) {
                  const text = `片道:${oneWayDays.length}日分\n出勤日:${
                    oneWayDays.join(",") || "-"
                  }`;
                  navigator.clipboard.writeText(text);
                  alert("コピーしました");
                } else {
                  const text =
                    `片道:${oneWayDays.length}日分\n出勤日:${
                      oneWayDays.join(",") || "-"
                    }\n\n` +
                    `往復:${roundTripDays.length}日分\n出勤日:${
                      roundTripDays.join(",") || "-"
                    }`;
                  navigator.clipboard.writeText(text);
                  alert("コピーしました");
                }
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
              color="primary"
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
              <a
                href="https://expense.moneyforward.com/expense_reports"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  height: "40px",
                  lineHeight: "40px",
                  padding: "0 16px",
                  fontSize: "1rem",
                  color: "#1976d2",
                  textDecoration: "underline",
                  cursor: "pointer",
                  background: "none",
                  border: "none",
                }}
              >
                MoneyForward
              </a>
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
  workDates, // 出勤日（movement_type = 1）
  setWorkDates, // 出勤日（movement_type = 1）を更新するための関数
  originalDataMap, // ← 追加
  movementType, // ←追加
}: {
  title: string;
  year: number;
  month: number;
  workDates: EditDate[]; // 出勤日（movement_type = 1）
  setWorkDates: React.Dispatch<React.SetStateAction<EditDate[]>>; // 出勤日（movement_type = 1）を更新するための関数
  originalDataMap: Record<string, { movement_type: number; memo?: string }[]>; // ← 追加
  movementType: 1 | 4; // ←追加
}) => {
  const matrix = getCalendarMatrix(year, month);

  const handleClick = (date: number | null) => {
    if (!date) return;
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(
      date
    ).padStart(2, "0")}`;

    setWorkDates((prev) => {
      const found = prev.find((d) => d.date === dateStr);

      if (found) {
        // ON → OFF （色を消す）→ editFlag true にする（でも配列からは消さない）
        return prev.map(
          (d) =>
            d.date === dateStr
              ? { ...d, editFlag: true, removed: !d.removed }
              : d //editFlagがtrueになっていたからクリックしても色が消えなくなっていた
        );
      } else {
        // OFF → ON （色をつける）→ 新規追加 editFlag: true
        return [...prev, { date: dateStr, editFlag: true, removed: false }];
      }
    });
  };

  // 色つける判定
  const isSelected = (d: EditDate) => {
    return !d.removed;
  };
  const CALENDAR_CELL_WIDTH=100/7 //カレンダーのセルの幅（%）
  // const CALENDAR_CELL_HEIGHT=72 //カレンダーのセルの高さ（px）

  return (
    
    <div>
      <h3>{title}</h3>
      <table style={{ tableLayout: "fixed", width: "90%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {["日", "月", "火", "水", "木", "金", "土"].map((day) => (
              <th key={day} style={{ fontSize: "14px", padding: "4px 0" }}>{day}</th>
            ))}
          </tr>
        </thead>
        {/* <tbody>
          {matrix.map((week, i) => (
            <tr key={i}>
              {week.map((date, j) => {
                // if (!date) return 
                // <td key={j} style={{ width: `${CALENDAR_CELL_WIDTH}%`,aspectRatio:"157/72" }}></td>;
  
                  const dateStr = `${year}-${String(month).padStart(
                    2,
                    "0"
                  )}-${String(date).padStart(2, "0")}`;
                  const isWork = workDates.some(
                    (d) => d.date === dateStr && isSelected(d)
                  );
                  const memoTextColor = isWork ? "#fff" : "#333"; // 選択時は白、非選択時は濃いグレー
                  // originalDataMapからmemoを取得
                   const memoText = (originalDataMap?.[dateStr] || [])
                    .find((m) => m.movement_type === movementType && m.memo)
                    ?.memo ??"";

                  // 背景色の設定
                  let bgColor = "";
                  const isSunday = j === 0;
                  const isSaturday = j === 6;
  
                  let isHolidayCell = false;
                  if (date) {
                    const dateObj = new Date(year, month - 1, date);
                    isHolidayCell = isHoliday(dateObj);
                  }

                  const tdClassName=
                    (isSunday ? "sunday " : "") +
                        (isSaturday ? "saturday " : "") +
                        (isHolidayCell ? "holiday " : "") +
                        (isWork ? "selected" : "")

                  return (
                    <td
                      key={j}
                      className={tdClassName}
                      style={{
                        // 固定サイズ（幅はテーブル固定で均等割り、縦は固定px）
                        width: `${CALENDAR_CELL_WIDTH}%`,
                        // maxWidth: `${CALENDAR_CELL_WIDTH}%`,
                        // aspectRatio: "157 / 72", // 縦横比を維持
                        // height: `${CALENDAR_CELL_HEIGHT}px`,
                        boxSizing: "border-box",
                        padding: 0,
                        cursor: "pointer",
                        textAlign: "center",
                        verticalAlign: "top",
                        overflow: "hidden", // はみ出しを隠す
                        whiteSpace: "nowrap", // 改行させない
                      }}
                      onClick={() => handleClick(date)}
                    >
                      <div
                        style={{
                          fontSize: "14px", // 日付の文字サイズ固定
                          lineHeight: "16px",
                          height: "18px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {date}
                      </div>
                      {memoText && (
                        <div
                          style={{
                            marginTop: "4px",
                            fontSize: "10px", // memoの文字サイズ固定
                            color: memoTextColor, //差し替え
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            maxWidth: "100%",
                            height: "calc(72px - 18px - 12px)", // セル内に収める
                          }}
                          title={memoText}
                        >
                          {memoText}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody> */}
        <tbody>
  {matrix.map((week, i) => (
    <tr key={i}>
      {week.map((date, j) => {
        const dateStr = date
          ? `${year}-${String(month).padStart(2, "0")}-${String(date).padStart(2, "0")}`
          : "";

        const isWork = date
          ? workDates.some((d) => d.date === dateStr && isSelected(d))
          : false;

        const isSunday = j === 0;
        const isSaturday = j === 6;

        let isHolidayCell = false;
        if (date) {
          const d = new Date(year, month - 1, date);
          isHolidayCell = isHoliday(d);
        }

        const memoText = date
          ? (originalDataMap?.[dateStr] || [])
              .find((m) => m.movement_type === movementType && m.memo)?.memo ?? ""
          : "";

        const tdClassName =
          (isSunday ? "sunday " : "") +
          (isSaturday ? "saturday " : "") +
          (isHolidayCell ? "holiday " : "") +
          (isWork ? "selected" : "");

        return (
          <td
            key={j}
            className={tdClassName}
            style={{
              width: `${100 / 7}%`, // 列幅等分
              padding: 0,           // 余白は .calendar-cell に任せる
              textAlign: "center",
              verticalAlign: "top",
              overflow: "hidden",
              whiteSpace: "nowrap",
            }}
            onClick={() => date && handleClick(date)}
          >
            {/* ★ 比率固定はこのラッパーに任せる */}
            <div className="calendar-cell">
              <div className="calendar-date">{date || ""}</div>
              {!!memoText && (
                <div className="calendar-memo" title={memoText}>
                  {memoText}
                </div>
              )}
            </div>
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
