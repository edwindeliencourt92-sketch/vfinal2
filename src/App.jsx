import { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ─── STORAGE ─────────────────────────────────────────────────────────────────
const sGet = k => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } };
const sSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e) { console.warn("Storage full:", k, e); return false; } };
// Photos stored separately as raw strings (not JSON) to save space
const photoGet = k => { try { return localStorage.getItem(k) || null; } catch { return null; } };
const photoSet = (k, v) => { try { if(v) localStorage.setItem(k, v); return true; } catch(e) { console.warn("Photo storage full:", k); return false; } };
const photoDelete = k => { try { localStorage.removeItem(k); } catch {} };

// ─── i18n ─────────────────────────────────────────────────────────────────────
const LANGS = {
  fr: {
    gym:"GYM", cardio:"CARDIO", stats:"STATS", plan:"PLAN", profil:"PROFIL", home:"HOME",
    newSession:"NOUVELLE SÉANCE", endSession:"✅ TERMINER", rest:"⏱️ REPOS", hiit:"⚡ HIIT",
    addSet:"+ SÉRIE", search:"🔍 Rechercher un exercice...", all:"Tout", favorites:"⭐ Favoris",
    templates:"📋 TEMPLATES", upper:"💪 HAUT", lower:"🦵 BAS",
    noData:"Pas encore de données.", progression:"📈 PROGRESSION",
    imbalances:"⚖️ DÉSÉQUILIBRES", autoProgram:"🗓️ PROGRAMME AUTO",
    voice:"🎤 VOCAL", vibration:"📳 VIBRATION", exportPdf:"🖨️ EXPORT PDF",
    lang:"🌍 LANGUE", darkMode:"🌗 MODE", color:"🌈 COULEUR",
    badges:"🏆 BADGES", theme:"🎨 THÈME", save:"💾 DONNÉES",
    infos:"👤 Infos", planTab:"🗓️ Plan", badgesTab:"🏆 Badges", themeTab:"🎨 Thème", saveTab:"💾 Données",
    thisWeek:"CETTE SEMAINE", sessions:"SÉANCES", totalKg:"TOTAL KG", kcalBurned:"KCAL BRÛLÉES",
    suggestion:"💡 Suggestion", suggestText:"Tu as réussi toutes tes séries ! Essaie",
    suggestNext:"la prochaine fois.",
    weeklyFreq:"Fréquence habituelle", nextSession:"Prochaine séance suggérée",
    programWeeks:"Durée du programme",
    objective:"OBJECTIF", corporel:"CORPOREL", notifications:"🔔 NOTIFICATIONS",
    beforeAfter:"📸 AVANT / APRÈS", before:"AVANT", after:"APRÈS",
    export:"⬇️ EXPORTER", importData:"⬆️ IMPORTER", share:"🤝 PARTAGE",
    publish:"📤", importBtn:"📥",
    voiceActive:"🎤 EN ÉCOUTE...", voiceStop:"⏹ STOP",
    voiceHint:"Dis : \"série terminée, 10 répétitions, 80 kilos\"",
    face:"FACE", back:"DOS", male:"♂ HOMME", female:"♀ FEMME",
    start:"▶ DÉMARRER", pause:"⏸ PAUSE", resume:"▶ REPRENDRE", reset:"↺",
    done:"✓ DONE", finished:"✅ Terminé !",
    muscleMap:"🫀 CARTE MUSCULAIRE", aiCoach:"🤖 COACH IA",
    records:"🏆 RECORDS PERSONNELS", lastSessions:"📅 DERNIÈRES SÉANCES",
    totalLifted:"TOTAL SOULEVÉ",
  },
  en: {
    gym:"GYM", cardio:"CARDIO", stats:"STATS", plan:"PLAN", profil:"PROFILE", home:"HOME",
    newSession:"NEW SESSION", endSession:"✅ FINISH", rest:"⏱️ REST", hiit:"⚡ HIIT",
    addSet:"+ SET", search:"🔍 Search exercise...", all:"All", favorites:"⭐ Favorites",
    templates:"📋 TEMPLATES", upper:"💪 UPPER", lower:"🦵 LOWER",
    noData:"No data yet.", progression:"📈 PROGRESSION",
    imbalances:"⚖️ IMBALANCES", autoProgram:"🗓️ AUTO PROGRAM",
    voice:"🎤 VOICE", vibration:"📳 VIBRATION", exportPdf:"🖨️ EXPORT PDF",
    lang:"🌍 LANGUAGE", darkMode:"🌗 THEME", color:"🌈 COLOR",
    badges:"🏆 BADGES", theme:"🎨 THEME", save:"💾 DATA",
    infos:"👤 Info", planTab:"🗓️ Plan", badgesTab:"🏆 Badges", themeTab:"🎨 Theme", saveTab:"💾 Data",
    thisWeek:"THIS WEEK", sessions:"SESSIONS", totalKg:"TOTAL KG", kcalBurned:"KCAL BURNED",
    suggestion:"💡 Suggestion", suggestText:"You nailed all sets! Try",
    suggestNext:"next time.",
    weeklyFreq:"Usual frequency", nextSession:"Suggested next session",
    programWeeks:"Program duration",
    objective:"OBJECTIVE", corporel:"BODY", notifications:"🔔 NOTIFICATIONS",
    beforeAfter:"📸 BEFORE / AFTER", before:"BEFORE", after:"AFTER",
    export:"⬇️ EXPORT", importData:"⬆️ IMPORT", share:"🤝 SHARE",
    publish:"📤", importBtn:"📥",
    voiceActive:"🎤 LISTENING...", voiceStop:"⏹ STOP",
    voiceHint:"Say: \"set done, 10 reps, 80 kilos\"",
    face:"FRONT", back:"BACK", male:"♂ MALE", female:"♀ FEMALE",
    start:"▶ START", pause:"⏸ PAUSE", resume:"▶ RESUME", reset:"↺",
    done:"✓ DONE", finished:"✅ Done!",
    muscleMap:"🫀 MUSCLE MAP", aiCoach:"🤖 AI COACH",
    records:"🏆 PERSONAL RECORDS", lastSessions:"📅 LAST SESSIONS",
    totalLifted:"TOTAL LIFTED",
  },
  es: {
    gym:"GYM", cardio:"CARDIO", stats:"STATS", plan:"PLAN", profil:"PERFIL", home:"INICIO",
    newSession:"NUEVA SESIÓN", endSession:"✅ TERMINAR", rest:"⏱️ DESCANSO", hiit:"⚡ HIIT",
    addSet:"+ SERIE", search:"🔍 Buscar ejercicio...", all:"Todo", favorites:"⭐ Favoritos",
    templates:"📋 PLANTILLAS", upper:"💪 SUPERIOR", lower:"🦵 INFERIOR",
    noData:"Sin datos aún.", progression:"📈 PROGRESIÓN",
    imbalances:"⚖️ DESEQUILIBRIOS", autoProgram:"🗓️ PROGRAMA AUTO",
    voice:"🎤 VOZ", vibration:"📳 VIBRACIÓN", exportPdf:"🖨️ EXPORTAR PDF",
    lang:"🌍 IDIOMA", darkMode:"🌗 MODO", color:"🌈 COLOR",
    badges:"🏆 INSIGNIAS", theme:"🎨 TEMA", save:"💾 DATOS",
    infos:"👤 Info", planTab:"🗓️ Plan", badgesTab:"🏆 Insignias", themeTab:"🎨 Tema", saveTab:"💾 Datos",
    thisWeek:"ESTA SEMANA", sessions:"SESIONES", totalKg:"TOTAL KG", kcalBurned:"KCAL QUEMADAS",
    suggestion:"💡 Sugerencia", suggestText:"¡Completaste todas las series! Prueba",
    suggestNext:"la próxima vez.",
    weeklyFreq:"Frecuencia habitual", nextSession:"Próxima sesión sugerida",
    programWeeks:"Duración del programa",
    objective:"OBJETIVO", corporel:"CORPORAL", notifications:"🔔 NOTIFICACIONES",
    beforeAfter:"📸 ANTES / DESPUÉS", before:"ANTES", after:"DESPUÉS",
    export:"⬇️ EXPORTAR", importData:"⬆️ IMPORTAR", share:"🤝 COMPARTIR",
    publish:"📤", importBtn:"📥",
    voiceActive:"🎤 ESCUCHANDO...", voiceStop:"⏹ PARAR",
    voiceHint:"Di: \"serie hecha, 10 repeticiones, 80 kilos\"",
    face:"FRENTE", back:"ESPALDA", male:"♂ HOMBRE", female:"♀ MUJER",
    start:"▶ EMPEZAR", pause:"⏸ PAUSA", resume:"▶ REANUDAR", reset:"↺",
    done:"✓ LISTO", finished:"✅ ¡Terminado!",
    muscleMap:"🫀 MAPA MUSCULAR", aiCoach:"🤖 ENTRENADOR IA",
    records:"🏆 RÉCORDS PERSONALES", lastSessions:"📅 ÚLTIMAS SESIONES",
    totalLifted:"TOTAL LEVANTADO",
  },
};

// ─── EXERCISES ────────────────────────────────────────────────────────────────
const EX = {
  upper: [
    // PECTORAUX (14 exos)
    {id:"bench",name:{fr:"Développé couché barre",en:"Barbell Bench Press",es:"Press banca barra"},muscle:"Pectoraux",icon:"🏋️",grp:"Pectoraux",push:true,r:{cl:1,cr:1,sl:.3,sr:.3,tl:.5,tr:.5}},
    {id:"incline",name:{fr:"Développé incliné barre",en:"Incline Barbell Press",es:"Press inclinado barra"},muscle:"Pecto haut",icon:"📐",grp:"Pectoraux",push:true,r:{cl:.9,cr:.9,sl:.5,sr:.5,tl:.4,tr:.4}},
    {id:"decline",name:{fr:"Développé décliné",en:"Decline Bench Press",es:"Press declinado"},muscle:"Pecto bas",icon:"📉",grp:"Pectoraux",push:true,r:{cl:1,cr:1,tl:.3,tr:.3}},
    {id:"flat_db",name:{fr:"Développé haltères plat",en:"Flat DB Press",es:"Press DB plano"},muscle:"Pectoraux",icon:"🏅",grp:"Pectoraux",push:true,r:{cl:1,cr:1,sl:.3,sr:.3}},
    {id:"incline_db",name:{fr:"Développé haltères incliné",en:"Incline DB Press",es:"Press DB inclinado"},muscle:"Pecto haut",icon:"📈",grp:"Pectoraux",push:true,r:{cl:.9,cr:.9,sl:.4,sr:.4}},
    {id:"cable_fly",name:{fr:"Écarté câble croisé",en:"Cable Crossover",es:"Cruce de poleas"},muscle:"Pecto internes",icon:"🦅",grp:"Pectoraux",push:true,r:{cl:1,cr:1}},
    {id:"db_fly",name:{fr:"Écarté haltères plat",en:"DB Fly",es:"Aperturas DB"},muscle:"Pectoraux",icon:"🦋",grp:"Pectoraux",push:true,r:{cl:1,cr:1}},
    {id:"pec_deck",name:{fr:"Pec Deck / Butterfly",en:"Pec Deck",es:"Pec Deck"},muscle:"Pectoraux",icon:"🤜",grp:"Pectoraux",push:true,r:{cl:1,cr:1}},
    {id:"dips",name:{fr:"Dips lestés",en:"Weighted Dips",es:"Fondos lastrados"},muscle:"Triceps/Pecto",icon:"⬇️",grp:"Pectoraux",push:true,r:{tl:1,tr:1,cl:.6,cr:.6}},
    {id:"pushup",name:{fr:"Pompes lestées",en:"Weighted Push-ups",es:"Flexiones lastradas"},muscle:"Pecto/Triceps",icon:"✊",grp:"Pectoraux",push:true,r:{cl:.8,cr:.8,tl:.7,tr:.7}},
    {id:"svend",name:{fr:"Svend Press",en:"Svend Press",es:"Svend Press"},muscle:"Pecto internes",icon:"🤜",grp:"Pectoraux",push:true,r:{cl:1,cr:1}},
    {id:"landmine_press",name:{fr:"Landmine Press pecto",en:"Landmine Press",es:"Press landmine"},muscle:"Pecto/Épaules",icon:"🚀",grp:"Pectoraux",push:true,r:{cl:.8,cr:.8,sl:.4,sr:.4}},
    {id:"chest_dip",name:{fr:"Dips pectoraux (penché)",en:"Chest Dips",es:"Fondos pectorales"},muscle:"Pecto bas",icon:"⬇️",grp:"Pectoraux",push:true,r:{cl:1,cr:1,tl:.5,tr:.5}},
    {id:"guillotine",name:{fr:"Guillotine Press",en:"Guillotine Press",es:"Press guillotina"},muscle:"Pecto haut",icon:"⚔️",grp:"Pectoraux",push:true,r:{cl:1,cr:1,sl:.3,sr:.3}},
    // ÉPAULES (13 exos)
    {id:"ohp",name:{fr:"Développé militaire barre",en:"Barbell OHP",es:"Press militar barra"},muscle:"Épaules",icon:"🔺",grp:"Épaules",push:true,r:{sl:1,sr:1,tl:.6,tr:.6,tp:.3}},
    {id:"db_ohp",name:{fr:"Développé militaire haltères",en:"DB Shoulder Press",es:"Press hombro DB"},muscle:"Épaules",icon:"🏆",grp:"Épaules",push:true,r:{sl:1,sr:1,tl:.4,tr:.4}},
    {id:"arnold",name:{fr:"Arnold Press",en:"Arnold Press",es:"Press Arnold"},muscle:"Épaules 3 faisceaux",icon:"🌀",grp:"Épaules",push:true,r:{sl:1,sr:1,tl:.4,tr:.4}},
    {id:"lateral",name:{fr:"Élévations latérales",en:"Lateral Raises",es:"Elevaciones laterales"},muscle:"Deltoïdes latéraux",icon:"↔️",grp:"Épaules",push:true,r:{sl:1,sr:1}},
    {id:"cable_lateral",name:{fr:"Élévations latérales câble",en:"Cable Lateral Raise",es:"Elevación lateral polea"},muscle:"Deltoïdes latéraux",icon:"🔗",grp:"Épaules",push:true,r:{sl:1,sr:1}},
    {id:"frontraise",name:{fr:"Élévations frontales",en:"Front Raises",es:"Elevaciones frontales"},muscle:"Deltoïdes antérieurs",icon:"⬆️",grp:"Épaules",push:true,r:{sl:.8,sr:.8,tl:.3,tr:.3}},
    {id:"facepull",name:{fr:"Face Pull câble",en:"Face Pull",es:"Face Pull"},muscle:"Deltoïdes arrière",icon:"🎯",grp:"Épaules",pull:true,r:{sl:.8,sr:.8,tp:.6}},
    {id:"rear_delt_fly",name:{fr:"Écarté oiseau haltères",en:"Rear Delt Fly",es:"Aperturas deltoide posterior"},muscle:"Deltoïdes arrière",icon:"🦅",grp:"Épaules",pull:true,r:{sl:.7,sr:.7,tp:.5}},
    {id:"shrug",name:{fr:"Haussements épaules barre",en:"Barbell Shrugs",es:"Encogimientos barra"},muscle:"Trapèzes",icon:"🤷",grp:"Épaules",pull:true,r:{tp:1}},
    {id:"db_shrug",name:{fr:"Haussements haltères",en:"DB Shrugs",es:"Encogimientos DB"},muscle:"Trapèzes",icon:"🏔️",grp:"Épaules",pull:true,r:{tp:1}},
    {id:"upright_row",name:{fr:"Rowing menton",en:"Upright Row",es:"Remo al mentón"},muscle:"Trapèzes/Épaules",icon:"⬆️",grp:"Épaules",pull:true,r:{sl:.7,sr:.7,tp:.8,bl:.3,br:.3}},
    {id:"landmine_lateral",name:{fr:"Élévation latérale landmine",en:"Landmine Lateral",es:"Landmine lateral"},muscle:"Deltoïdes latéraux",icon:"🎪",grp:"Épaules",push:true,r:{sl:1,sr:1}},
    {id:"machine_fly_rear",name:{fr:"Oiseau machine",en:"Machine Rear Delt Fly",es:"Máquina deltoides posterior"},muscle:"Deltoïdes arrière",icon:"⚙️",grp:"Épaules",pull:true,r:{sl:.7,sr:.7,tp:.4}},
    // DOS (15 exos)
    {id:"pullup",name:{fr:"Tractions pronation",en:"Pull-ups",es:"Dominadas pronación"},muscle:"Dorsal/Biceps",icon:"🔝",grp:"Dos",pull:true,r:{ll:1,lr:1,bl:.7,br:.7,tp:.5}},
    {id:"chinup",name:{fr:"Chin-ups supination",en:"Chin-ups",es:"Dominadas supinación"},muscle:"Biceps/Dorsal",icon:"☝️",grp:"Dos",pull:true,r:{bl:1,br:1,ll:.7,lr:.7}},
    {id:"neutral_pu",name:{fr:"Tractions prise neutre",en:"Neutral-grip Pull-ups",es:"Dominadas neutras"},muscle:"Grand dorsal",icon:"🤲",grp:"Dos",pull:true,r:{ll:1,lr:1,bl:.5,br:.5}},
    {id:"row",name:{fr:"Rowing barre penché",en:"Barbell Row",es:"Remo con barra"},muscle:"Dos/Trapèzes",icon:"🪝",grp:"Dos",pull:true,r:{ll:.8,lr:.8,tp:1,bl:.5,br:.5}},
    {id:"pendlay",name:{fr:"Pendlay Row",en:"Pendlay Row",es:"Remo Pendlay"},muscle:"Dos/Trapèzes",icon:"⚓",grp:"Dos",pull:true,r:{ll:.8,lr:.8,tp:.9}},
    {id:"db_row",name:{fr:"Rowing haltère 1 bras",en:"Single-arm DB Row",es:"Remo mancuerna"},muscle:"Grand dorsal",icon:"🪜",grp:"Dos",pull:true,r:{ll:1,lr:1,bl:.4,br:.4}},
    {id:"lat_pull",name:{fr:"Tirage poulie haute prise large",en:"Wide Lat Pulldown",es:"Jalón al pecho agarre ancho"},muscle:"Grand dorsal",icon:"⬇️",grp:"Dos",pull:true,r:{ll:1,lr:1,bl:.5,br:.5}},
    {id:"lat_pull_close",name:{fr:"Tirage poulie prise serrée",en:"Close-grip Lat Pulldown",es:"Jalón presa estrecha"},muscle:"Grand dorsal",icon:"⬇️",grp:"Dos",pull:true,r:{ll:.9,lr:.9,bl:.6,br:.6}},
    {id:"cable_row",name:{fr:"Rowing câble assis",en:"Seated Cable Row",es:"Remo en polea sentado"},muscle:"Dos/Trapèzes",icon:"🔗",grp:"Dos",pull:true,r:{ll:.9,lr:.9,tp:.7,bl:.4,br:.4}},
    {id:"rack_pull",name:{fr:"Rack Pull",en:"Rack Pull",es:"Rack Pull"},muscle:"Dos/Trapèzes",icon:"🏗️",grp:"Dos",pull:true,r:{tp:1,ll:.6,lr:.6,lb:.8}},
    {id:"seal_row",name:{fr:"Seal Row (banc incliné)",en:"Seal Row",es:"Seal Row"},muscle:"Dos complet",icon:"🦭",grp:"Dos",pull:true,r:{ll:.9,lr:.9,tp:.9}},
    {id:"meadows",name:{fr:"Meadows Row",en:"Meadows Row",es:"Remo Meadows"},muscle:"Grand dorsal",icon:"🌿",grp:"Dos",pull:true,r:{ll:1,lr:1,tp:.5}},
    {id:"tbar_row",name:{fr:"T-Bar Row",en:"T-Bar Row",es:"Remo en T"},muscle:"Dos épais",icon:"✝️",grp:"Dos",pull:true,r:{ll:.8,lr:.8,tp:.9,bl:.4,br:.4}},
    {id:"straight_arm",name:{fr:"Tirage bras tendu câble",en:"Straight-arm Pulldown",es:"Pulldown brazos estirados"},muscle:"Grand dorsal",icon:"🦾",grp:"Dos",pull:true,r:{ll:1,lr:1}},
    {id:"hyperext",name:{fr:"Extensions lombaires",en:"Back Extensions",es:"Extensiones lumbares"},muscle:"Lombaires",icon:"🌉",grp:"Dos",r:{lb:1,gl:.4,gr:.4,hl:.3,hr:.3}},
    // BICEPS
    {id:"curl",name:{fr:"Curl biceps barre",en:"Barbell Curl",es:"Curl con barra"},muscle:"Biceps",icon:"💪",grp:"Biceps",pull:true,r:{bl:1,br:1,fl:.4,fr:.4}},
    {id:"hammer",name:{fr:"Curl marteau haltères",en:"Hammer Curl",es:"Curl martillo"},muscle:"Brachial",icon:"🔨",grp:"Biceps",pull:true,r:{bl:.8,br:.8,fl:.7,fr:.7}},
    {id:"preacher",name:{fr:"Curl pupitre",en:"Preacher Curl",es:"Curl en predicador"},muscle:"Biceps pic",icon:"🪑",grp:"Biceps",pull:true,r:{bl:1,br:1}},
    {id:"incl_curl",name:{fr:"Curl incliné haltères",en:"Incline DB Curl",es:"Curl inclinado"},muscle:"Biceps chef long",icon:"↗️",grp:"Biceps",pull:true,r:{bl:1,br:1}},
    {id:"cable_curl",name:{fr:"Curl câble",en:"Cable Curl",es:"Curl en polea"},muscle:"Biceps",icon:"〽️",grp:"Biceps",pull:true,r:{bl:1,br:1}},
    {id:"conc_curl",name:{fr:"Curl concentré",en:"Concentration Curl",es:"Curl concentrado"},muscle:"Biceps pic",icon:"🎯",grp:"Biceps",pull:true,r:{bl:1,br:1}},
    {id:"spider_curl",name:{fr:"Spider Curl",en:"Spider Curl",es:"Spider Curl"},muscle:"Biceps",icon:"🕷️",grp:"Biceps",pull:true,r:{bl:1,br:1}},
    // TRICEPS
    {id:"tricep_pd",name:{fr:"Pushdown câble",en:"Tricep Pushdown",es:"Extensión en polea"},muscle:"Triceps",icon:"🔱",grp:"Triceps",push:true,r:{tl:1,tr:1}},
    {id:"skull",name:{fr:"Skull Crusher",en:"Skull Crusher",es:"Skull Crusher"},muscle:"Triceps",icon:"💀",grp:"Triceps",push:true,r:{tl:1,tr:1}},
    {id:"cg_bench",name:{fr:"Développé serré",en:"Close Grip Bench",es:"Press agarre cerrado"},muscle:"Triceps/Pecto",icon:"🤜",grp:"Triceps",push:true,r:{tl:1,tr:1,cl:.4,cr:.4}},
    {id:"oh_ext",name:{fr:"Extension overhead",en:"Overhead Tricep Extension",es:"Extensión overhead"},muscle:"Triceps chef long",icon:"🙌",grp:"Triceps",push:true,r:{tl:1,tr:1}},
    {id:"kick_back",name:{fr:"Kickback triceps",en:"Tricep Kickback",es:"Patada tríceps"},muscle:"Triceps",icon:"↩️",grp:"Triceps",push:true,r:{tl:1,tr:1}},
    {id:"dip_bench",name:{fr:"Dips banc triceps",en:"Bench Dips",es:"Fondos banco"},muscle:"Triceps",icon:"🪑",grp:"Triceps",push:true,r:{tl:1,tr:1}},
    // AVANT-BRAS / CORE
    {id:"farmer",name:{fr:"Farmer Walk",en:"Farmer Walk",es:"Farmer Walk"},muscle:"Avant-bras/Trapèzes",icon:"🧺",grp:"Avant-bras",r:{fl:1,fr:1,tp:.7}},
    {id:"wrist_curl",name:{fr:"Curl poignets barre",en:"Wrist Curl",es:"Curl muñecas"},muscle:"Avant-bras fléchisseurs",icon:"🦾",grp:"Avant-bras",r:{fl:1,fr:1}},
    {id:"rev_wrist",name:{fr:"Reverse Wrist Curl",en:"Reverse Wrist Curl",es:"Reverse Wrist Curl"},muscle:"Avant-bras extenseurs",icon:"💪",grp:"Avant-bras",r:{fl:1,fr:1}},
    {id:"plank",name:{fr:"Gainage planche",en:"Plank",es:"Plancha"},muscle:"Core",icon:"🧱",grp:"Avant-bras",r:{ab:1,lb:.6}},
    {id:"ab_wheel",name:{fr:"Roue abdominale",en:"Ab Wheel",es:"Rueda abdominal"},muscle:"Abdos/Core",icon:"⚙️",grp:"Avant-bras",r:{ab:1,lb:.4}},
    {id:"cable_crunch",name:{fr:"Crunch câble",en:"Cable Crunch",es:"Crunch en polea"},muscle:"Abdominaux",icon:"🌀",grp:"Avant-bras",r:{ab:1}},
  ],
  lower: [
    // QUADRICEPS (10 exos)
    {id:"squat",name:{fr:"Squat barre haut",en:"High Bar Squat",es:"Sentadilla barra alta"},muscle:"Quad/Fessiers",icon:"🦵",grp:"Quadriceps",r:{ql:1,qr:1,gl:.7,gr:.7,hl:.3,hr:.3}},
    {id:"low_bar_sq",name:{fr:"Squat barre basse",en:"Low Bar Squat",es:"Sentadilla barra baja"},muscle:"Quad/Fessiers/Ischio",icon:"🏋️",grp:"Quadriceps",r:{ql:.9,qr:.9,gl:.8,gr:.8,hl:.5,hr:.5}},
    {id:"front_sq",name:{fr:"Squat avant",en:"Front Squat",es:"Sentadilla frontal"},muscle:"Quadriceps",icon:"🔲",grp:"Quadriceps",r:{ql:1,qr:1,gl:.4,gr:.4}},
    {id:"hack_sq",name:{fr:"Hack Squat machine",en:"Hack Squat",es:"Hack Squat"},muscle:"Quadriceps",icon:"🏗️",grp:"Quadriceps",r:{ql:1,qr:1}},
    {id:"goblet",name:{fr:"Goblet Squat",en:"Goblet Squat",es:"Sentadilla goblet"},muscle:"Quad/Core",icon:"🏆",grp:"Quadriceps",r:{ql:.9,qr:.9,ab:.4,gl:.5,gr:.5}},
    {id:"leg_press",name:{fr:"Presse cuisses",en:"Leg Press",es:"Prensa"},muscle:"Quadriceps",icon:"⚙️",grp:"Quadriceps",r:{ql:1,qr:1,gl:.5,gr:.5}},
    {id:"leg_ext",name:{fr:"Leg Extension",en:"Leg Extension",es:"Extensión de piernas"},muscle:"Quadriceps isolé",icon:"⚡",grp:"Quadriceps",r:{ql:1,qr:1}},
    {id:"sissy",name:{fr:"Sissy Squat",en:"Sissy Squat",es:"Sissy Squat"},muscle:"Quadriceps",icon:"🪄",grp:"Quadriceps",r:{ql:1,qr:1}},
    {id:"zercher",name:{fr:"Zercher Squat",en:"Zercher Squat",es:"Sentadilla Zercher"},muscle:"Quad/Dos/Core",icon:"⚒️",grp:"Quadriceps",r:{ql:.9,qr:.9,gl:.5,gr:.5,ab:.4}},
    {id:"overhead_sq",name:{fr:"Overhead Squat",en:"Overhead Squat",es:"Sentadilla overhead"},muscle:"Quad/Core/Épaules",icon:"🙌",grp:"Quadriceps",r:{ql:1,qr:1,sl:.5,sr:.5,ab:.6}},
    // ISCHIO (9 exos)
    {id:"deadlift",name:{fr:"Soulevé de terre conventionnel",en:"Conventional Deadlift",es:"Peso muerto convencional"},muscle:"Ischio/Dos/Fessiers",icon:"⚡",grp:"Ischio",r:{hl:1,hr:1,lb:1,gl:.8,gr:.8,tp:.5}},
    {id:"rdl",name:{fr:"Romanian Deadlift",en:"Romanian Deadlift",es:"Peso muerto rumano"},muscle:"Ischio/Fessiers",icon:"📏",grp:"Ischio",r:{hl:1,hr:1,lb:.7,gl:.6,gr:.6}},
    {id:"sumo_dl",name:{fr:"Soulevé de terre sumo",en:"Sumo Deadlift",es:"Peso muerto sumo"},muscle:"Fessiers/Adducteurs",icon:"🥋",grp:"Ischio",r:{gl:1,gr:1,hl:.6,hr:.6}},
    {id:"good_m",name:{fr:"Good Morning",en:"Good Morning",es:"Good Morning"},muscle:"Ischio/Lombaires",icon:"🌄",grp:"Ischio",r:{hl:.9,hr:.9,lb:1}},
    {id:"nordic",name:{fr:"Nordic Curl",en:"Nordic Hamstring Curl",es:"Curl nórdico"},muscle:"Ischio excentrique",icon:"❄️",grp:"Ischio",r:{hl:1,hr:1}},
    {id:"leg_curl",name:{fr:"Leg Curl couché",en:"Lying Leg Curl",es:"Curl piernas tumbado"},muscle:"Ischio",icon:"🌀",grp:"Ischio",r:{hl:1,hr:1}},
    {id:"leg_curl_s",name:{fr:"Leg Curl assis",en:"Seated Leg Curl",es:"Curl piernas sentado"},muscle:"Ischio",icon:"💺",grp:"Ischio",r:{hl:1,hr:1}},
    {id:"glute_ham",name:{fr:"Glute Ham Raise",en:"Glute Ham Raise",es:"Glute Ham Raise"},muscle:"Ischio/Fessiers",icon:"🍑",grp:"Ischio",r:{hl:1,hr:1,gl:.7,gr:.7}},
    {id:"single_rdl",name:{fr:"RDL 1 jambe",en:"Single-leg RDL",es:"Peso muerto 1 pierna"},muscle:"Ischio/Équilibre",icon:"🦩",grp:"Ischio",r:{hl:1,hr:1,gl:.5,gr:.5}},
    // FESSIERS (9 exos)
    {id:"hip_thr",name:{fr:"Hip Thrust barre",en:"Barbell Hip Thrust",es:"Hip Thrust barra"},muscle:"Fessiers",icon:"🍑",grp:"Fessiers",r:{gl:1,gr:1,hl:.4,hr:.4}},
    {id:"hip_thr_db",name:{fr:"Hip Thrust haltère",en:"DB Hip Thrust",es:"Hip Thrust DB"},muscle:"Fessiers",icon:"💎",grp:"Fessiers",r:{gl:1,gr:1,hl:.3,hr:.3}},
    {id:"b_squat",name:{fr:"Squat bulgare",en:"Bulgarian Split Squat",es:"Sentadilla búlgara"},muscle:"Fessiers/Quad",icon:"🏔️",grp:"Fessiers",r:{gl:.9,gr:.9,ql:.8,qr:.8}},
    {id:"glute_k",name:{fr:"Kickback câble fessiers",en:"Cable Glute Kickback",es:"Patada glúteo polea"},muscle:"Fessiers",icon:"↗️",grp:"Fessiers",r:{gl:1,gr:1}},
    {id:"abductor",name:{fr:"Abducteur machine",en:"Hip Abduction Machine",es:"Máquina abductora"},muscle:"Abducteurs/Fessiers",icon:"↔️",grp:"Fessiers",r:{gl:.8,gr:.8}},
    {id:"adductor",name:{fr:"Adducteur machine",en:"Hip Adduction Machine",es:"Máquina aductora"},muscle:"Adducteurs",icon:"🦿",grp:"Fessiers",r:{gl:.6,gr:.6}},
    {id:"hip_ext_cb",name:{fr:"Hip Extension câble",en:"Cable Hip Extension",es:"Extensión cadera polea"},muscle:"Fessiers",icon:"🎯",grp:"Fessiers",r:{gl:1,gr:1}},
    {id:"glute_bridge",name:{fr:"Pont fessiers au sol",en:"Glute Bridge",es:"Puente de glúteos"},muscle:"Fessiers",icon:"🌉",grp:"Fessiers",r:{gl:1,gr:1,hl:.3,hr:.3}},
    {id:"cable_pullthrough",name:{fr:"Cable Pull-through",en:"Cable Pull-through",es:"Cable Pull-through"},muscle:"Fessiers/Ischio",icon:"🔗",grp:"Fessiers",r:{gl:.9,gr:.9,hl:.6,hr:.6}},
    // FENTES (6 exos)
    {id:"lunge",name:{fr:"Fentes avant",en:"Forward Lunges",es:"Zancadas delanteras"},muscle:"Quad/Fessiers",icon:"🚶",grp:"Fentes",r:{ql:.9,qr:.9,gl:.7,gr:.7}},
    {id:"rev_lunge",name:{fr:"Fentes arrière",en:"Reverse Lunges",es:"Zancadas inversas"},muscle:"Fessiers/Quad",icon:"↩️",grp:"Fentes",r:{ql:.8,qr:.8,gl:.8,gr:.8}},
    {id:"step_up",name:{fr:"Step-up lestés",en:"Weighted Step-up",es:"Step-up lastrado"},muscle:"Quad/Fessiers",icon:"🪜",grp:"Fentes",r:{ql:.8,qr:.8,gl:.7,gr:.7}},
    {id:"curtsy",name:{fr:"Curtsy Lunge",en:"Curtsy Lunge",es:"Zancada curtsy"},muscle:"Fessiers/Abducteurs",icon:"👑",grp:"Fentes",r:{gl:.9,gr:.9,ql:.7,qr:.7}},
    {id:"walking_lunge",name:{fr:"Fentes marchées",en:"Walking Lunges",es:"Zancadas caminando"},muscle:"Quad/Fessiers",icon:"🚶",grp:"Fentes",r:{ql:.9,qr:.9,gl:.8,gr:.8}},
    {id:"lateral_lunge",name:{fr:"Fentes latérales",en:"Lateral Lunges",es:"Zancadas laterales"},muscle:"Fessiers/Adducteurs",icon:"↔️",grp:"Fentes",r:{gl:.8,gr:.8,ql:.7,qr:.7}},
    // MOLLETS (5 exos)
    {id:"calf_s",name:{fr:"Mollets debout barre",en:"Standing Calf Raise",es:"Gemelos de pie"},muscle:"Gastrocnémien",icon:"👣",grp:"Mollets",r:{cl_f:1,cr_f:1}},
    {id:"calf_sit",name:{fr:"Mollets assis machine",en:"Seated Calf Raise",es:"Gemelos sentado"},muscle:"Soléaire",icon:"🪑",grp:"Mollets",r:{cl_f:1,cr_f:1}},
    {id:"donkey_c",name:{fr:"Donkey Calf Raise",en:"Donkey Calf Raise",es:"Donkey Calf"},muscle:"Gastrocnémien",icon:"🫏",grp:"Mollets",r:{cl_f:1,cr_f:1}},
    {id:"single_calf",name:{fr:"Mollet 1 jambe",en:"Single-leg Calf Raise",es:"Gemelo una pierna"},muscle:"Gastrocnémien",icon:"🦶",grp:"Mollets",r:{cl_f:1,cr_f:1}},
    {id:"leg_press_calf",name:{fr:"Mollets à la presse",en:"Leg Press Calf Raise",es:"Gemelos en prensa"},muscle:"Gastrocnémien",icon:"⚙️",grp:"Mollets",r:{cl_f:1,cr_f:1}},
  ],
};

const TEMPLATES = [
  {id:"push",name:{fr:"Push",en:"Push",es:"Empuje"},icon:"💪",desc:{fr:"Pecto · Épaules · Triceps",en:"Chest · Shoulders · Triceps",es:"Pecho · Hombros · Tríceps"},color:"#FF6B2C",exos:["bench","incline","cable_fly","ohp","lateral","facepull","tricep_pd","skull","oh_ext"]},
  {id:"pull",name:{fr:"Pull",en:"Pull",es:"Tirón"},icon:"🔝",desc:{fr:"Dos · Biceps · Trapèzes",en:"Back · Biceps · Traps",es:"Espalda · Bíceps · Trapecios"},color:"#3B82F6",exos:["pullup","row","lat_pull","db_row","cable_row","curl","hammer","preacher"]},
  {id:"legs",name:{fr:"Legs",en:"Legs",es:"Piernas"},icon:"🦵",desc:{fr:"Quad · Ischio · Fessiers · Mollets",en:"Quads · Hamstrings · Glutes · Calves",es:"Cuádriceps · Isquios · Glúteos"},color:"#22C55E",exos:["squat","rdl","leg_press","leg_curl","hip_thr","bulgarian","calf_s","goblet"]},
  {id:"upper",name:{fr:"Haut corps",en:"Upper Body",es:"Tren superior"},icon:"🏋️",desc:{fr:"Full upper — équilibré",en:"Full upper — balanced",es:"Tren superior completo"},color:"#8B5CF6",exos:["bench","pullup","ohp","row","curl","tricep_pd"]},
  {id:"fullbody",name:{fr:"Full Body",en:"Full Body",es:"Cuerpo completo"},icon:"⚡",desc:{fr:"Corps complet — 6 mouvements",en:"Full body — 6 key moves",es:"Cuerpo completo — 6 movimientos"},color:"#F59E0B",exos:["squat","bench","deadlift","ohp","pullup","dips"]},
  {id:"ppl",name:{fr:"PPL complet",en:"PPL Full",es:"PPL completo"},icon:"🔄",desc:{fr:"Push + Pull + Legs",en:"Push + Pull + Legs",es:"Empuje + Tirón + Piernas"},color:"#EC4899",exos:["bench","incline","ohp","lateral","pullup","row","curl","squat","rdl","hip_thr","calf_s"]},
  {id:"glutes",name:{fr:"Fessiers",en:"Glutes",es:"Glúteos"},icon:"🍑",desc:{fr:"Fessiers & Ischio — focus féminin",en:"Glutes & Hamstrings focus",es:"Glúteos e Isquios"},color:"#F472B6",exos:["hip_thr","rdl","bulgarian","glute_k","leg_curl","abductor","curtsy","goblet"]},
  {id:"strength",name:{fr:"Force pure",en:"Pure Strength",es:"Fuerza pura"},icon:"🔥",desc:{fr:"Mouvements de base lourds",en:"Heavy compound movements",es:"Movimientos compuestos pesados"},color:"#EF4444",exos:["squat","bench","deadlift","ohp","row","pullup"]},
];

const CARDIO_TYPES = [
  {id:"run",name:{fr:"Course",en:"Running",es:"Carrera"},icon:"🏃",unit:"km",color:"#FF6B2C",met:9.8},
  {id:"bike",name:{fr:"Vélo",en:"Cycling",es:"Ciclismo"},icon:"🚴",unit:"km",color:"#3B82F6",met:7.5},
  {id:"swim",name:{fr:"Natation",en:"Swimming",es:"Natación"},icon:"🏊",unit:"m",color:"#06B6D4",met:6.0},
  {id:"stairs",name:{fr:"Escaliers",en:"Stairs",es:"Escaleras"},icon:"🪜",unit:"étages",color:"#F59E0B",met:8.0},
  {id:"incline_w",name:{fr:"Marche inclinée",en:"Incline Walk",es:"Marcha inclinada"},icon:"📈",unit:"km",color:"#10B981",met:5.0},
  {id:"elevation",name:{fr:"Rando/Dénivelé",en:"Hiking",es:"Senderismo"},icon:"⛰️",unit:"m D+",color:"#8B5CF6",met:6.5},
  {id:"rowing",name:{fr:"Rameur",en:"Rowing",es:"Remo"},icon:"🚣",unit:"m",color:"#EC4899",met:7.0},
  {id:"hiit_c",name:{fr:"HIIT",en:"HIIT",es:"HIIT"},icon:"⚡",unit:"min",color:"#EF4444",met:10.5},
  {id:"jump_rope",name:{fr:"Corde à sauter",en:"Jump Rope",es:"Comba"},icon:"🪢",unit:"sauts",color:"#FF6B2C",met:11.0},
  {id:"boxing",name:{fr:"Boxe/MMA",en:"Boxing/MMA",es:"Boxeo/MMA"},icon:"🥊",unit:"rounds",color:"#EF4444",met:9.5},
  {id:"walk",name:{fr:"Marche",en:"Walk",es:"Caminar"},icon:"🚶",unit:"km",color:"#22C55E",met:3.5},
  {id:"yoga",name:{fr:"Yoga",en:"Yoga",es:"Yoga"},icon:"🧘",unit:"min",color:"#A78BFA",met:2.5},
  {id:"football",name:{fr:"Football/Sports coll.",en:"Football/Team Sports",es:"Fútbol/Deportes"},icon:"⚽",unit:"min",color:"#4ADE80",met:7.5},
  {id:"tennis",name:{fr:"Tennis/Padel",en:"Tennis/Padel",es:"Tenis/Pádel"},icon:"🎾",unit:"sets",color:"#FBBF24",met:7.3},
  {id:"cycling_indoor",name:{fr:"Vélo indoor",en:"Indoor Cycling",es:"Ciclismo indoor"},icon:"🏠",unit:"km",color:"#60A5FA",met:8.0},
];

const SWIM_STYLES=[{id:"crawl",name:"Crawl",icon:"🌊"},{id:"brasse",name:"Brasse",icon:"🐸"},{id:"apnee",name:"Apnée",icon:"🤿"},{id:"dos",name:"Dos crawlé",icon:"🔄"}];
const DAYS={fr:["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"],en:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],es:["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"]};
const DAYS_FULL={fr:["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"],en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],es:["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"]};

const OBJECTIVES = [
  {id:"mass",    label:{fr:"Prise de masse",           en:"Muscle Gain",       es:"Volumen"},      icon:"💪",  color:"#FF6B2C", tip:{fr:"6-10 reps lourd, surplus +300 kcal/j. Priorise bench, squat, row.",en:"6-10 heavy reps, +300 kcal/day surplus. Focus on bench, squat, row.",es:"6-10 reps pesado, +300 kcal/día. Prioriza press, sentadilla, remo."}},
  {id:"strength",label:{fr:"Force pure",               en:"Pure Strength",     es:"Fuerza pura"},  icon:"⚡",  color:"#F59E0B", tip:{fr:"1-5 reps, repos 3-5 min, progression linéaire. Big 3 en priorité.",en:"1-5 reps, 3-5 min rest, linear progression. Big 3 first.",es:"1-5 reps, descanso 3-5 min, progresión lineal."}},
  {id:"cut",     label:{fr:"Sèche",                    en:"Cut / Fat Loss",    es:"Definición"},   icon:"🔥",  color:"#EF4444", tip:{fr:"Déficit -300 kcal/j, maintien des charges. Cardio LISS 3×/sem.",en:"-300 kcal/day deficit, maintain weights. LISS cardio 3×/week.",es:"Déficit -300 kcal/día, mantener cargas. Cardio LISS 3×/sem."}},
  {id:"recomp",  label:{fr:"Recomposition corporelle", en:"Body Recomposition", es:"Recomposición"},icon:"⚡🔥",color:"#8B5CF6", tip:{fr:"Perdre du gras ET gagner du muscle simultanément. Légère restriction calorique (-100 à -200 kcal), protéines élevées (2g/kg/j), progression sur les charges. Résultats plus lents mais double bénéfice. Cardio modéré 2-3×/sem.",en:"Lose fat AND gain muscle at the same time. Slight caloric deficit (-100 to -200 kcal), high protein (2g/kg/day), progressive overload. Slower but double benefit. Moderate cardio 2-3×/week.",es:"Perder grasa Y ganar músculo. Déficit leve (-100 a -200 kcal), proteínas altas (2g/kg/día), progresión de cargas. Cardio moderado 2-3×/sem."}},
  {id:"cardio",  label:{fr:"Cardio / Endurance",       en:"Cardio / Endurance",es:"Cardio"},       icon:"🏃",  color:"#3B82F6", tip:{fr:"Zone 2 (65-75% FC max), 3-5×/semaine. Progresser sur la distance.",en:"Zone 2 (65-75% max HR), 3-5×/week. Progress on distance.",es:"Zona 2 (65-75% FCM), 3-5×/semana. Progresa en distancia."}},
  {id:"wellness",label:{fr:"Bien-être",                en:"Wellness",          es:"Bienestar"},    icon:"🌟",  color:"#22C55E", tip:{fr:"Activité régulière, mobilité, écoute du corps. Sans pression.",en:"Regular activity, mobility, listen to your body.",es:"Actividad regular, movilidad, escucha tu cuerpo."}},
];

const LEVELS = [
  {id:"beginner",   icon:"🌱", label:"Débutant",      desc:"0 à 6 mois de salle",             detail:"Tu apprends les bases. Programme Full Body 3×/sem, charges légères, technique avant tout. Les progrès seront rapides !", reco:{days:3,tpl:"fullbody"}},
  {id:"returning",  icon:"🔄", label:"Reprise",       desc:"Retour après 1+ mois de pause",   detail:"Ton corps se souvient mais tu as perdu de la force. Volume réduit au départ, progression prudente sur 4-6 semaines.", reco:{days:3,tpl:"fullbody"}},
  {id:"intermediate",icon:"🔥",label:"Intermédiaire", desc:"6 mois à 2 ans de pratique",      detail:"Tu maîtrises les bases. Push/Pull/Legs ou Upper/Lower, progression sur les grands mouvements.", reco:{days:4,tpl:"upper"}},
  {id:"advanced",   icon:"⚡", label:"Avancé",        desc:"2 ans+ de pratique sérieuse",     detail:"Les programmes simples ne suffisent plus. PPL 5-6×/sem, périodisation et spécialisation.", reco:{days:5,tpl:"ppl"}},
];

const THEME_COLORS=[{id:"orange",label:"Orange",v:"#FF6B2C"},{id:"blue",label:"Blue",v:"#3B82F6"},{id:"green",label:"Green",v:"#22C55E"},{id:"purple",label:"Purple",v:"#8B5CF6"},{id:"pink",label:"Pink",v:"#EC4899"},{id:"red",label:"Red",v:"#EF4444"},{id:"teal",label:"Teal",v:"#14B8A6"},{id:"gold",label:"Gold",v:"#F59E0B"}];

const VIBRATION_PATTERNS={none:{label:{fr:"Aucune",en:"None",es:"Ninguna"},pattern:[]},short:{label:{fr:"Courte",en:"Short",es:"Corta"},pattern:[100]},medium:{label:{fr:"Moyenne",en:"Medium",es:"Media"},pattern:[200,100,200]},long:{label:{fr:"Longue",en:"Long",es:"Larga"},pattern:[300,100,300,100,300]},triple:{label:{fr:"Triple",en:"Triple",es:"Triple"},pattern:[100,50,100,50,100]}};

const BADGES_DEF=[
  {id:"first",  icon:"🥇",label:{fr:"Première séance",     en:"First session",     es:"Primera sesión"},    desc:{fr:"L'aventure commence !",     en:"Adventure starts!",    es:"¡Comienza!"},           why:{fr:"Complète ta 1ère séance de muscu.",         en:"Complete your 1st session.",           es:"Completa tu 1ª sesión."},        check:(s)=>s.length>=1},
  {id:"s5",    icon:"5️⃣",label:{fr:"5 séances",           en:"5 sessions",        es:"5 sesiones"},        desc:{fr:"Tu prends l'habitude.",      en:"Getting the habit.",   es:"Cogiendo el hábito."},  why:{fr:"Effectue 5 séances au total.",               en:"Complete 5 sessions total.",           es:"Completa 5 sesiones en total."},  check:(s)=>s.length>=5},
  {id:"s10",   icon:"🔟",label:{fr:"10 séances",          en:"10 sessions",       es:"10 sesiones"},       desc:{fr:"La régularité paye.",        en:"Consistency pays.",    es:"La regularidad paga."}, why:{fr:"Effectue 10 séances au total.",              en:"Complete 10 sessions total.",          es:"Completa 10 sesiones en total."}, check:(s)=>s.length>=10},
  {id:"s25",   icon:"🔥",label:{fr:"25 séances",          en:"25 sessions",       es:"25 sesiones"},       desc:{fr:"Un vrai athlète !",          en:"A real athlete!",      es:"¡Atleta de verdad!"},   why:{fr:"Effectue 25 séances au total.",              en:"Complete 25 sessions total.",          es:"Completa 25 sesiones en total."}, check:(s)=>s.length>=25},
  {id:"s50",   icon:"💥",label:{fr:"50 séances",          en:"50 sessions",       es:"50 sesiones"},       desc:{fr:"Machine de guerre.",         en:"War machine.",         es:"Máquina de guerra."},   why:{fr:"Effectue 50 séances au total.",              en:"Complete 50 sessions total.",          es:"Completa 50 sesiones en total."}, check:(s)=>s.length>=50},
  {id:"s100",  icon:"💯",label:{fr:"100 séances",         en:"100 sessions",      es:"100 sesiones"},      desc:{fr:"Légendaire.",                en:"Legendary.",           es:"Legendario."},           why:{fr:"Effectue 100 séances au total.",             en:"Complete 100 sessions total.",         es:"Completa 100 sesiones en total."},check:(s)=>s.length>=100},
  {id:"s200",  icon:"🏛️",label:{fr:"200 séances",         en:"200 sessions",      es:"200 sesiones"},      desc:{fr:"Monument vivant.",           en:"Living legend.",       es:"Leyenda viva."},         why:{fr:"Effectue 200 séances au total.",             en:"Complete 200 sessions total.",         es:"Completa 200 sesiones en total."},check:(s)=>s.length>=200},
  {id:"kg500", icon:"🔵",label:{fr:"500 kg soulevés",     en:"500 kg lifted",     es:"500 kg levantados"}, desc:{fr:"Demi-tonne !",               en:"Half-ton!",            es:"¡Media tonelada!"},     why:{fr:"Soulève 500 kg cumulés au total.",           en:"Lift 500 kg total.",                   es:"Levanta 500 kg en total."},       check:(s)=>s.reduce((a,x)=>a+(x.totalKg||0),0)>=500},
  {id:"kg1k",  icon:"💪",label:{fr:"1 000 kg soulevés",   en:"1,000 kg lifted",   es:"1.000 kg"},          desc:{fr:"Première tonne !",          en:"First ton!",           es:"¡Primera tonelada!"},   why:{fr:"Soulève 1 000 kg cumulés au total.",         en:"Lift 1,000 kg total.",                 es:"Levanta 1.000 kg en total."},     check:(s)=>s.reduce((a,x)=>a+(x.totalKg||0),0)>=1000},
  {id:"kg5k",  icon:"🏗️",label:{fr:"5 000 kg soulevés",   en:"5,000 kg lifted",   es:"5.000 kg"},          desc:{fr:"5 tonnes !",                en:"5 tons!",              es:"¡5 toneladas!"},         why:{fr:"Soulève 5 000 kg cumulés au total.",         en:"Lift 5,000 kg total.",                 es:"Levanta 5.000 kg en total."},     check:(s)=>s.reduce((a,x)=>a+(x.totalKg||0),0)>=5000},
  {id:"kg10k", icon:"🚀",label:{fr:"10 000 kg soulevés",  en:"10,000 kg lifted",  es:"10.000 kg"},         desc:{fr:"10 tonnes !",               en:"10 tons!",             es:"¡10 toneladas!"},        why:{fr:"Soulève 10 000 kg cumulés au total.",        en:"Lift 10,000 kg total.",                es:"Levanta 10.000 kg en total."},    check:(s)=>s.reduce((a,x)=>a+(x.totalKg||0),0)>=10000},
  {id:"pr1",   icon:"⭐",label:{fr:"Premier PR",          en:"First PR",          es:"Primer récord"},     desc:{fr:"Ton premier record !",       en:"Your first record!",   es:"¡Tu primer récord!"},   why:{fr:"Bats un de tes records personnels.",         en:"Beat one of your personal records.",   es:"Supera uno de tus récords."},     check:(s,c,pr)=>Object.keys(pr).length>=1},
  {id:"pr5",   icon:"🏆",label:{fr:"5 PRs",              en:"5 PRs",             es:"5 récords"},         desc:{fr:"Machine à records.",         en:"Record machine.",      es:"Máquina de récords."},   why:{fr:"Établis 5 records personnels différents.",   en:"Set 5 different personal records.",    es:"Establece 5 récords distintos."},  check:(s,c,pr)=>Object.keys(pr).length>=5},
  {id:"pr10",  icon:"👑",label:{fr:"10 PRs",             en:"10 PRs",            es:"10 récords"},        desc:{fr:"Légende.",                   en:"Legend.",              es:"Leyenda."},              why:{fr:"Établis 10 records personnels différents.",  en:"Set 10 different personal records.",   es:"Establece 10 récords distintos."}, check:(s,c,pr)=>Object.keys(pr).length>=10},
  {id:"pr20",  icon:"💎",label:{fr:"20 PRs",             en:"20 PRs",            es:"20 récords"},        desc:{fr:"Collection de records.",     en:"Record collection.",   es:"Colección de récords."}, why:{fr:"Établis 20 records personnels différents.",  en:"Set 20 different personal records.",   es:"Establece 20 récords distintos."}, check:(s,c,pr)=>Object.keys(pr).length>=20},
  {id:"c1",    icon:"🏃",label:{fr:"Premier cardio",     en:"First cardio",      es:"Primer cardio"},     desc:{fr:"Bienvenue côté cardio.",     en:"Welcome to cardio.",   es:"Bienvenido al cardio."}, why:{fr:"Enregistre ta 1ère session cardio.",         en:"Log your first cardio session.",       es:"Registra tu 1ª sesión cardio."},  check:(s,c)=>c.length>=1},
  {id:"c10",   icon:"🚴",label:{fr:"10 cardios",         en:"10 cardio sessions",es:"10 cardios"},        desc:{fr:"Cardio régulier.",           en:"Regular cardio.",      es:"Cardio regular."},       why:{fr:"Effectue 10 sessions cardio.",               en:"Complete 10 cardio sessions.",         es:"Completa 10 sesiones cardio."},   check:(s,c)=>c.length>=10},
  {id:"c50",   icon:"🏅",label:{fr:"50 cardios",         en:"50 cardio sessions",es:"50 cardios"},        desc:{fr:"Cardio addict !",            en:"Cardio addict!",       es:"¡Adicto al cardio!"},   why:{fr:"Effectue 50 sessions cardio.",               en:"Complete 50 cardio sessions.",         es:"Completa 50 sesiones cardio."},   check:(s,c)=>c.length>=50},
  {id:"km100", icon:"🗺️",label:{fr:"100 km parcourus",   en:"100 km covered",    es:"100 km"},            desc:{fr:"Le tour de la ville.",       en:"Around the city.",     es:"Vuelta a la ciudad."},   why:{fr:"Parcours 100 km en cardio au total.",        en:"Cover 100 km total in cardio.",        es:"Recorre 100 km en cardio."},      check:(s,c)=>c.reduce((a,x)=>a++(x.dist||0),0)>=100},
  {id:"kcal10k",icon:"🔥",label:{fr:"10 000 kcal",       en:"10,000 kcal",       es:"10.000 kcal"},       desc:{fr:"Véritable fournaise !",      en:"True furnace!",        es:"¡Horno ardiente!"},     why:{fr:"Brûle 10 000 kcal cumulées (muscu+cardio).",en:"Burn 10,000 kcal total (gym+cardio).", es:"Quema 10.000 kcal en total."},    check:(s,c)=>c.reduce((a,x)=>a+(x.kcal||0),0)+s.reduce((a,x)=>a+(x.kcalBurned||0),0)>=10000},
  {id:"multi3",icon:"🎨",label:{fr:"3 sports cardio",    en:"3 cardio sports",   es:"3 deportes cardio"}, desc:{fr:"Polyvalent !",               en:"Versatile!",           es:"¡Polivalente!"},         why:{fr:"Pratique 3 types de cardio différents.",     en:"Do 3 different cardio types.",         es:"Practica 3 tipos de cardio."},    check:(s,c)=>new Set(c.map(x=>x.type)).size>=3},
  {id:"w3",    icon:"📅",label:{fr:"3 séances en 7j",    en:"3 sessions/7d",     es:"3 sesiones/7d"},     desc:{fr:"Belle semaine !",            en:"Great week!",          es:"¡Gran semana!"},         why:{fr:"Fais 3 séances dans les 7 derniers jours.",  en:"Do 3 sessions in the last 7 days.",    es:"Haz 3 sesiones en los últimos 7d."}, check:(s)=>{const d=new Date();d.setDate(d.getDate()-7);return s.filter(x=>new Date(x.date)>d).length>=3;}},
  {id:"w5",    icon:"🗓️",label:{fr:"5 séances en 7j",    en:"5 sessions/7d",     es:"5 sesiones/7d"},     desc:{fr:"Semaine parfaite !",         en:"Perfect week!",        es:"¡Semana perfecta!"},     why:{fr:"Fais 5 séances dans les 7 derniers jours.",  en:"Do 5 sessions in the last 7 days.",    es:"Haz 5 sesiones en los últimos 7d."}, check:(s)=>{const d=new Date();d.setDate(d.getDate()-7);return s.filter(x=>new Date(x.date)>d).length>=5;}},
  {id:"early", icon:"🌅",label:{fr:"Séance matinale",    en:"Morning session",   es:"Sesión matutina"},   desc:{fr:"Avant 7h !",                 en:"Before 7am!",          es:"¡Antes de las 7!"},      why:{fr:"Fais une séance avant 7h du matin.",         en:"Train before 7am.",                    es:"Entrena antes de las 7am."},      check:(s)=>s.some(x=>new Date(x.date).getHours()<7)},
  {id:"night", icon:"🌙",label:{fr:"Séance nocturne",    en:"Night session",     es:"Sesión nocturna"},   desc:{fr:"Après 22h.",                 en:"After 10pm.",          es:"Después de las 22h."},   why:{fr:"Fais une séance après 22h.",                 en:"Train after 10pm.",                    es:"Entrena después de las 22h."},    check:(s)=>s.some(x=>new Date(x.date).getHours()>=22)},
  {id:"ex5",   icon:"🎨",label:{fr:"5 exos différents",  en:"5 exercises",       es:"5 ejercicios"},      desc:{fr:"Varié.",                     en:"Varied.",              es:"Variado."},               why:{fr:"Utilise 5 exercices différents en tout.",     en:"Use 5 different exercises total.",     es:"Usa 5 ejercicios distintos."},    check:(s)=>new Set(s.flatMap(x=>Object.keys(x.sets||{}))).size>=5},
  {id:"ex20",  icon:"🏙️",label:{fr:"20 exos différents", en:"20 exercises",      es:"20 ejercicios"},     desc:{fr:"Bibliothèque vivante.",      en:"Living library.",      es:"Biblioteca viviente."},  why:{fr:"Utilise 20 exercices différents en tout.",    en:"Use 20 different exercises total.",    es:"Usa 20 ejercicios distintos."},   check:(s)=>new Set(s.flatMap(x=>Object.keys(x.sets||{}))).size>=20},
  {id:"profile",icon:"👤",label:{fr:"Profil complété",   en:"Profile completed",  es:"Perfil completado"}, desc:{fr:"Tout renseigné.",            en:"All filled.",          es:"Todo completado."},       why:{fr:"Renseigne ton prénom, poids et taille.",     en:"Fill name, weight and height.",        es:"Rellena nombre, peso y altura."},  check:(s,c,pr,prof)=>!!(prof?.name&&prof?.weight&&prof?.height)},
  {id:"heavy", icon:"🏋️",label:{fr:"Session 1000+ kg",   en:"1000+ kg session",  es:"Sesión 1000+ kg"},   desc:{fr:"Séance de titan.",           en:"Titan session.",       es:"Sesión de titán."},      why:{fr:"Soulève plus de 1000 kg dans une seule séance.",en:"Lift 1000+ kg in a single session.",es:"Levanta 1000+ kg en una sesión."},check:(s)=>s.some(x=>x.totalKg>=1000)},
  {id:"recomp",icon:"⚡🔥",label:{fr:"Recomp warrior",    en:"Recomp warrior",    es:"Guerrero recomp"},   desc:{fr:"Double objectif !",          en:"Double goal!",         es:"¡Doble objetivo!"},      why:{fr:"Sélectionne l'objectif Recomposition dans le profil.",en:"Set Body Recomposition as your goal.",es:"Selecciona Recomposición como objetivo."}, check:(s,c,pr,prof)=>prof?.objective==="recomp"},
  {id:"template",icon:"📋",label:{fr:"Template utilisé", en:"Template used",     es:"Plantilla usada"},   desc:{fr:"Stratégie optimale.",        en:"Optimal strategy.",    es:"Estrategia óptima."},    why:{fr:"Charge un template de programme dans le GYM.",en:"Load a program template in GYM.",     es:"Carga una plantilla en el GYM."},  check:(s,c,pr,prof,meas,misc)=>!!(misc?.templateUsed)},
  {id:"voice", icon:"🎤",label:{fr:"Vocal logging",      en:"Voice logging",     es:"Registro vocal"},    desc:{fr:"Mains libres !",             en:"Hands free!",          es:"¡Manos libres!"},        why:{fr:"Utilise la commande vocale pour logger une série.",en:"Use voice command to log a set.",  es:"Usa el comando de voz."},          check:(s,c,pr,prof,meas,misc)=>!!(misc?.voiceUsed)},
  {id:"progression",icon:"📈",label:{fr:"Progression suivie",en:"Progression tracked",es:"Progresión"},  desc:{fr:"Tu analyses.",               en:"You analyze.",         es:"Analizas tus datos."},   why:{fr:"Consulte la progression d'un exo dans les Stats.",en:"Check exercise progression in Stats.",es:"Consulta la progresión en Stats."}, check:(s,c,pr,prof,meas,misc)=>!!(misc?.progressionViewed)},
  {id:"imbalance",icon:"⚖️",label:{fr:"Coach déséquilibre",en:"Balance coach",  es:"Coach equilibrio"},  desc:{fr:"Coach dans l'âme.",          en:"Coach at heart.",      es:"Entrenador nato."},      why:{fr:"Consulte les déséquilibres musculaires dans les Stats.",en:"Check muscle imbalances in Stats.",es:"Consulta los desequilibrios en Stats."}, check:(s,c,pr,prof,meas,misc)=>!!(misc?.imbalanceViewed)},
];

const FUN=[{max:25,fn:kg=>`${Math.round(kg/4)} 🐱`},{max:200,fn:kg=>`${Math.round(kg/30)} 🐕`},{max:1000,fn:kg=>`${(kg/200).toFixed(1)} 🏍️`},{max:10000,fn:kg=>`${(kg/1400).toFixed(2)} 🚗`},{max:Infinity,fn:kg=>`${(kg/70000).toFixed(4)} ✈️`}];
const funCmp=kg=>(FUN.find(f=>kg<f.max)||FUN.at(-1)).fn(Math.max(kg,0.1));

// ─── UTILS ────────────────────────────────────────────────────────────────────
const fmt=s=>`${String(Math.floor(Math.max(0,s)/60)).padStart(2,"0")}:${String(Math.max(0,s)%60).padStart(2,"0")}`;
const fmtD=iso=>new Date(iso).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"});
const todayISO=()=>new Date().toISOString().slice(0,10);
const pace=(km,sec)=>km>0&&sec>0?`${Math.floor(sec/60/km)}'${String(Math.round((sec/km)%60)).padStart(2,"0")}"`:null;
const calcVol=sets=>sets.reduce((a,s)=>a+(+(s.reps)||0)*(+(s.weight)||0),0);
const calcKcalCardio=(ct,form,w=75)=>{const h=((+form.min||0)*60+(+form.sec||0))/3600;return h>0?Math.round(ct.met*w*h*1.05):0;};
const calcKcalGym=(kg,dur=45)=>kg>0?Math.round(5.5*Math.max(dur,20)+kg*.015):0;
const n=name=>typeof name==="object"?name:name;
const tn=(name,lang)=>typeof name==="object"?(name[lang]||name.fr||name.en||Object.values(name)[0]):name;

function playBeep(){try{const ctx=new(window.AudioContext||window.webkitAudioContext)();[[0,523,.15,.45],[.17,659,.15,.5],[.34,784,.15,.55],[.51,1047,.3,.65]].forEach(([t,f,d,v])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.frequency.value=f;o.type="triangle";g.gain.setValueAtTime(0,ctx.currentTime+t);g.gain.linearRampToValueAtTime(v,ctx.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+t+d+.08);o.start(ctx.currentTime+t);o.stop(ctx.currentTime+t+d+.15);});}catch{}}
function playPR(){try{const ctx=new(window.AudioContext||window.webkitAudioContext)();[[0,523,.08],[.1,659,.08],[.2,784,.08],[.3,1047,.08],[.4,1319,.15],[.55,1047,.08],[.65,1319,.3]].forEach(([t,f,d])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.frequency.value=f;o.type="sine";g.gain.setValueAtTime(0,ctx.currentTime+t);g.gain.linearRampToValueAtTime(.6,ctx.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+t+d+.05);o.start(ctx.currentTime+t);o.stop(ctx.currentTime+t+d+.1);});}catch{}}
function playClick(){try{const ctx=new(window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.frequency.value=880;o.type="sine";g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(.3,ctx.currentTime+.01);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.08);o.start(ctx.currentTime);o.stop(ctx.currentTime+.1);}catch{}}
function vibrate(pattern){try{if(pattern&&pattern.length>0)navigator.vibrate?.(pattern);}catch{}}

// ─── PROGRESSION ENGINE ───────────────────────────────────────────────────────
function getProgressionSuggestion(exId, sessions) {
  const recent = sessions.filter(s => (s.sets?.[exId]||[]).length > 0).slice(-3);
  if (recent.length < 2) return null;
  const last = recent[recent.length - 1];
  const sets = last.sets?.[exId] || [];
  if (sets.length === 0) return null;
  const allDone = sets.every(s => s.done !== false);
  const maxW = Math.max(0, ...sets.map(s => +(s.weight)||0));
  const avgReps = sets.reduce((a,s) => a+(+(s.reps)||0), 0) / sets.length;
  if (allDone && maxW > 0 && avgReps >= 8) {
    return { type: "increase", weight: maxW, suggested: maxW + 2.5, reps: Math.round(avgReps) };
  }
  if (allDone && maxW > 0 && avgReps >= 5) {
    return { type: "volume", weight: maxW, suggested: maxW + 1.25, reps: Math.round(avgReps) };
  }
  return null;
}

// ─── IMBALANCE DETECTOR ───────────────────────────────────────────────────────
function detectImbalances(sessions, allEx, lang) {
  const vols = {};
  sessions.forEach(sess => {
    Object.entries(sess.sets || {}).forEach(([exId, sets]) => {
      const ex = allEx.find(e => e.id === exId);
      if (!ex) return;
      const vol = calcVol(sets);
      const grp = ex.grp;
      vols[grp] = (vols[grp] || 0) + vol;
      if (ex.push) vols._push = (vols._push || 0) + vol;
      if (ex.pull) vols._pull = (vols._pull || 0) + vol;
    });
  });
  const alerts = [];
  const push = vols._push || 0;
  const pull = vols._pull || 0;
  if (push > 0 && pull > 0) {
    const ratio = push / pull;
    if (ratio > 1.8) alerts.push({type:"danger",icon:"⚠️",msg:{fr:`Tu pousses ${ratio.toFixed(1)}× plus que tu ne tires. Ajoute du Dos/Biceps !`,en:`You push ${ratio.toFixed(1)}× more than you pull. Add more Back/Biceps!`,es:`Empujas ${ratio.toFixed(1)}× más de lo que tiras. ¡Añade Espalda/Bíceps!`},ratio:ratio.toFixed(1),a:{fr:"PUSH",en:"PUSH",es:"EMPUJE"},b:{fr:"PULL",en:"PULL",es:"TIRÓN"},pct:Math.round((push/(push+pull))*100)});
    else if (ratio < 0.55) alerts.push({type:"warning",icon:"ℹ️",msg:{fr:`Tu tires ${(1/ratio).toFixed(1)}× plus que tu ne pousses. Équilibre avec du Pecto/Épaules.`,en:`You pull ${(1/ratio).toFixed(1)}× more than you push. Balance with Chest/Shoulders.`,es:`Tiras ${(1/ratio).toFixed(1)}× más de lo que empujas. Equilibra con Pecho/Hombros.`},ratio:(1/ratio).toFixed(1),a:{fr:"PULL",en:"PULL",es:"TIRÓN"},b:{fr:"PUSH",en:"PUSH",es:"EMPUJE"},pct:Math.round((pull/(push+pull))*100)});
    else alerts.push({type:"ok",icon:"✅",msg:{fr:`Ratio Push/Pull équilibré (${ratio.toFixed(1)}). Excellent !`,en:`Push/Pull ratio balanced (${ratio.toFixed(1)}). Excellent!`,es:`Ratio Push/Pull equilibrado (${ratio.toFixed(1)}). ¡Excelente!`}});
  }
  const quad = (vols["Quadriceps"]||0);
  const post = (vols["Ischio"]||0) + (vols["Fessiers"]||0);
  if (quad > 0 && post > 0) {
    const r = quad / post;
    if (r > 2.5) alerts.push({type:"danger",icon:"⚠️",msg:{fr:`Tu travailles ${r.toFixed(1)}× plus les Quadriceps que la chaîne postérieure. Ajoute des Ischios/Fessiers !`,en:`Quads ${r.toFixed(1)}× more than posterior chain. Add Hamstrings/Glutes!`,es:`Cuádriceps ${r.toFixed(1)}× más que cadena posterior. ¡Añade Isquios/Glúteos!`}});
    else alerts.push({type:"ok",icon:"✅",msg:{fr:`Équilibre Quad/Postérieur correct (${r.toFixed(1)}).`,en:`Quad/Posterior balance good (${r.toFixed(1)}).`,es:`Equilibrio Cuád/Posterior correcto (${r.toFixed(1)}).`}});
  }
  return { vols, alerts };
}

// ─── AUTO-PROGRAM GENERATOR ──────────────────────────────────────────────────
function generateProgram(objective, daysPerWeek, weeks) {
  const schedules = {
    1: [[0]],
    2: [[0],[3]],
    3: [[0],[2],[4]],
    4: [[0],[1],[3],[4]],
    5: [[0],[1],[2],[4],[5]],
    6: [[0],[1],[2],[3],[4],[5]],
  };
  const days = schedules[Math.min(daysPerWeek, 6)] || schedules[3];
  
  const templatesByObj = {
    mass: ["push","pull","legs","push","pull","legs"],
    strength: ["strength","strength","legs","strength","strength","legs"],
    cut: ["fullbody","fullbody","fullbody","fullbody","fullbody","fullbody"],
    cardio: ["fullbody","fullbody","fullbody","fullbody","fullbody","fullbody"],
    wellness: ["upper","legs","fullbody","upper","legs","fullbody"],
  };
  const tplOrder = templatesByObj[objective] || templatesByObj.mass;
  const weekPlan = {};
  days.forEach((daySlots, i) => {
    daySlots.forEach(d => {
      const tpl = TEMPLATES.find(t => t.id === tplOrder[i % tplOrder.length]);
      weekPlan[d] = tpl ? [...tpl.exos] : [];
    });
  });
  // Fill missing days as rest
  for (let i = 0; i < 7; i++) { if (!weekPlan[i]) weekPlan[i] = []; }
  return { plan: weekPlan, weeks, daysPerWeek, objective };
}

// ─── BODY SCHEMA ─────────────────────────────────────────────────────────────
const heatColor=pct=>{if(!pct||pct<=0)return"none";if(pct<.15)return"#EF444470";if(pct<.35)return"#F59E0B80";if(pct<.6)return"#22C55E80";if(pct<.85)return"#3B82F680";return"#8B5CF6AA";};
const exColor=v=>{if(!v||v<=0)return"none";if(v<.4)return"#F59E0B80";if(v<.75)return"#FF6B2C99";return"#FF6B2CCC";};

function BodySVG({highlights={},mode="exercise",gender="male",accent="#FF6B2C",T,lang="fr"}){
  const[view,setView]=useState("front");
  const c=r=>mode==="exercise"?exColor(highlights[r]||0):heatColor(highlights[r]||0);
  const isFem=gender==="female";
  const W=160,H=310,cx=W/2;
  const shW=isFem?50:58,waW=isFem?32:40,hipW=isFem?54:46;
  const L=LANGS[lang]||LANGS.fr;
  return<div>
    <div style={{display:"flex",gap:6,justifyContent:"center",marginBottom:8}}>
      {["front","back"].map(v=><button key={v} onClick={()=>setView(v)} style={{padding:"4px 14px",border:`1px solid ${view===v?accent:"#333"}`,borderRadius:12,background:view===v?`${accent}22`:"transparent",color:view===v?accent:"#888",cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:11}}>{v==="front"?L.face:L.back}</button>)}
    </div>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{display:"block",maxHeight:265}}>
      <defs>
        <radialGradient id="skinRg"><stop offset="0%" stopColor="#d4956a"/><stop offset="100%" stopColor="#a0714f"/></radialGradient>
        <radialGradient id="skinRg2"><stop offset="0%" stopColor="#b8825a"/><stop offset="100%" stopColor="#8a5e38"/></radialGradient>
      </defs>
      {/* HEAD */}
      <ellipse cx={cx} cy={22} rx={isFem?15:17} ry={20} fill="url(#skinRg)" stroke="#8a5e38" strokeWidth=".5"/>
      <ellipse cx={cx} cy={7} rx={isFem?15:17} ry={10} fill={isFem?"#3d1a0a":"#1a0d00"} opacity=".7"/>
      <rect x={cx-7} y={40} width={14} height={13} rx={5} fill="url(#skinRg)"/>
      {/* TORSO */}
      <path d={`M${cx-shW/2},55 C${cx-shW/2-4},70 ${cx-waW/2},115 ${cx-waW/2},128 C${cx-hipW/2+4},145 ${cx-hipW/2},158 ${cx-hipW/2},165 L${cx+hipW/2},165 C${cx+hipW/2},158 ${cx+hipW/2},145 ${cx+waW/2},128 C${cx+waW/2},115 ${cx+shW/2+4},70 ${cx+shW/2},55 Z`} fill="url(#skinRg2)" stroke="#7a4d2a" strokeWidth=".5"/>
      {/* UPPER ARMS */}
      <path d={`M${cx-shW/2},57 C${cx-shW/2-5},62 ${cx-shW/2-14},82 ${cx-shW/2-11},100 L${cx-shW/2-1},101 C${cx-shW/2-2},83 ${cx-shW/2+1},63 ${cx-shW/2},57Z`} fill="url(#skinRg)"/>
      <path d={`M${cx+shW/2},57 C${cx+shW/2+5},62 ${cx+shW/2+14},82 ${cx+shW/2+11},100 L${cx+shW/2+1},101 C${cx+shW/2+2},83 ${cx+shW/2-1},63 ${cx+shW/2},57Z`} fill="url(#skinRg)"/>
      {/* FOREARMS */}
      <path d={`M${cx-shW/2-14},100 C${cx-shW/2-16},114 ${cx-shW/2-12},134 ${cx-shW/2-8},146 L${cx-shW/2-2},144 C${cx-shW/2-4},132 ${cx-shW/2-4},112 ${cx-shW/2-1},101Z`} fill="url(#skinRg)"/>
      <path d={`M${cx+shW/2+14},100 C${cx+shW/2+16},114 ${cx+shW/2+12},134 ${cx+shW/2+8},146 L${cx+shW/2+2},144 C${cx+shW/2+4},132 ${cx+shW/2+4},112 ${cx+shW/2+1},101Z`} fill="url(#skinRg)"/>
      <ellipse cx={cx-shW/2-8} cy={150} rx={6} ry={8} fill="url(#skinRg)"/>
      <ellipse cx={cx+shW/2+8} cy={150} rx={6} ry={8} fill="url(#skinRg)"/>
      {/* UPPER LEGS */}
      <path d={`M${cx-hipW/2+2},165 C${cx-hipW/2},173 ${cx-hipW/2+2},208 ${cx-hipW/2+5},226 L${cx-hipW/2+20},226 C${cx-hipW/2+20},208 ${cx-hipW/2+16},173 ${cx-hipW/2+14},165Z`} fill="url(#skinRg)"/>
      <path d={`M${cx+hipW/2-2},165 C${cx+hipW/2},173 ${cx+hipW/2-2},208 ${cx+hipW/2-5},226 L${cx+hipW/2-20},226 C${cx+hipW/2-20},208 ${cx+hipW/2-16},173 ${cx+hipW/2-14},165Z`} fill="url(#skinRg)"/>
      {/* LOWER LEGS */}
      <path d={`M${cx-hipW/2+5},226 C${cx-hipW/2+5},240 ${cx-hipW/2+7},268 ${cx-hipW/2+9},282 L${cx-hipW/2+19},282 C${cx-hipW/2+19},268 ${cx-hipW/2+18},240 ${cx-hipW/2+20},226Z`} fill="url(#skinRg)"/>
      <path d={`M${cx+hipW/2-5},226 C${cx+hipW/2-5},240 ${cx+hipW/2-7},268 ${cx+hipW/2-9},282 L${cx+hipW/2-19},282 C${cx+hipW/2-19},268 ${cx+hipW/2-18},240 ${cx+hipW/2-20},226Z`} fill="url(#skinRg)"/>
      <ellipse cx={cx-hipW/2+14} cy={288} rx={12} ry={7} fill="url(#skinRg2)"/>
      <ellipse cx={cx+hipW/2-14} cy={288} rx={12} ry={7} fill="url(#skinRg2)"/>

      {view==="front"&&<>
        {c("sl")!=="none"&&<ellipse cx={cx-shW/2+2} cy={66} rx={11} ry={13} fill={c("sl")} style={{transition:"fill .3s"}}/>}
        {c("sr")!=="none"&&<ellipse cx={cx+shW/2-2} cy={66} rx={11} ry={13} fill={c("sr")} style={{transition:"fill .3s"}}/>}
        {c("cl")!=="none"&&<ellipse cx={cx-14} cy={84} rx={15} ry={isFem?19:15} fill={c("cl")} style={{transition:"fill .3s"}}/>}
        {c("cr")!=="none"&&<ellipse cx={cx+14} cy={84} rx={15} ry={isFem?19:15} fill={c("cr")} style={{transition:"fill .3s"}}/>}
        {c("ab")!=="none"&&<><rect x={cx-10} y={106} width={20} height={11} rx={4} fill={c("ab")}/><rect x={cx-10} y={119} width={20} height={11} rx={4} fill={c("ab")}/><rect x={cx-10} y={132} width={20} height={9} rx={4} fill={c("ab")}/></>}
        {c("bl")!=="none"&&<ellipse cx={cx-shW/2-8} cy={76} rx={7} ry={17} fill={c("bl")} style={{transition:"fill .3s"}}/>}
        {c("br")!=="none"&&<ellipse cx={cx+shW/2+8} cy={76} rx={7} ry={17} fill={c("br")} style={{transition:"fill .3s"}}/>}
        {c("fl")!=="none"&&<ellipse cx={cx-shW/2-9} cy={118} rx={6} ry={15} fill={c("fl")} style={{transition:"fill .3s"}}/>}
        {c("fr")!=="none"&&<ellipse cx={cx+shW/2+9} cy={118} rx={6} ry={15} fill={c("fr")} style={{transition:"fill .3s"}}/>}
        {c("ql")!=="none"&&<ellipse cx={cx-hipW/2+11} cy={195} rx={10} ry={25} fill={c("ql")} style={{transition:"fill .3s"}}/>}
        {c("qr")!=="none"&&<ellipse cx={cx+hipW/2-11} cy={195} rx={10} ry={25} fill={c("qr")} style={{transition:"fill .3s"}}/>}
        {c("cl_f")!=="none"&&<ellipse cx={cx-hipW/2+12} cy={253} rx={7} ry={18} fill={c("cl_f")} style={{transition:"fill .3s"}}/>}
        {c("cr_f")!=="none"&&<ellipse cx={cx+hipW/2-12} cy={253} rx={7} ry={18} fill={c("cr_f")} style={{transition:"fill .3s"}}/>}
      </>}
      {view==="back"&&<>
        {c("tp")!=="none"&&<path d={`M${cx-18},55 Q${cx},67 ${cx+18},55 L${cx+24},82 Q${cx},88 ${cx-24},82Z`} fill={c("tp")} style={{transition:"fill .3s"}}/>}
        {c("ll")!=="none"&&<path d={`M${cx-shW/2+4},80 L${cx-shW/2-3},128 L${cx-14},138 L${cx-10},86Z`} fill={c("ll")} style={{transition:"fill .3s"}}/>}
        {c("lr")!=="none"&&<path d={`M${cx+shW/2-4},80 L${cx+shW/2+3},128 L${cx+14},138 L${cx+10},86Z`} fill={c("lr")} style={{transition:"fill .3s"}}/>}
        {c("lb")!=="none"&&<ellipse cx={cx} cy={135} rx={14} ry={13} fill={c("lb")} style={{transition:"fill .3s"}}/>}
        {c("tl")!=="none"&&<ellipse cx={cx-shW/2-7} cy={75} rx={7} ry={17} fill={c("tl")} style={{transition:"fill .3s"}}/>}
        {c("tr")!=="none"&&<ellipse cx={cx+shW/2+7} cy={75} rx={7} ry={17} fill={c("tr")} style={{transition:"fill .3s"}}/>}
        {c("gl")!=="none"&&<ellipse cx={cx-13} cy={170} rx={16} ry={13} fill={c("gl")} style={{transition:"fill .3s"}}/>}
        {c("gr")!=="none"&&<ellipse cx={cx+13} cy={170} rx={16} ry={13} fill={c("gr")} style={{transition:"fill .3s"}}/>}
        {c("hl")!=="none"&&<ellipse cx={cx-hipW/2+11} cy={200} rx={10} ry={22} fill={c("hl")} style={{transition:"fill .3s"}}/>}
        {c("hr")!=="none"&&<ellipse cx={cx+hipW/2-11} cy={200} rx={10} ry={22} fill={c("hr")} style={{transition:"fill .3s"}}/>}
        {c("cl_f")!=="none"&&<ellipse cx={cx-hipW/2+12} cy={252} rx={7} ry={18} fill={c("cl_f")} style={{transition:"fill .3s"}}/>}
        {c("cr_f")!=="none"&&<ellipse cx={cx+hipW/2-12} cy={252} rx={7} ry={18} fill={c("cr_f")} style={{transition:"fill .3s"}}/>}
      </>}
    </svg>
    {mode==="heatmap"&&<div style={{display:"flex",gap:4,flexWrap:"wrap",justifyContent:"center",marginTop:5}}>
      {[{c:"#EF444470",l:{fr:"Débutant",en:"Beginner",es:"Principiante"}},{c:"#F59E0B80",l:{fr:"Interm.",en:"Interm.",es:"Interm."}},{c:"#22C55E80",l:{fr:"Avancé",en:"Advanced",es:"Avanzado"}},{c:"#3B82F680",l:{fr:"Expert",en:"Expert",es:"Experto"}},{c:"#8B5CF6AA",l:{fr:"Élite 💜",en:"Elite 💜",es:"Élite 💜"}}].map(x=><div key={x.l.fr} style={{display:"flex",alignItems:"center",gap:3}}><div style={{width:8,height:8,borderRadius:2,background:x.c}}/><span style={{fontSize:8,color:"#888",fontFamily:"DM Sans,sans-serif"}}>{x.l[lang]||x.l.fr}</span></div>)}
    </div>}
  </div>;
}

// ─── CHARTS ──────────────────────────────────────────────────────────────────
function BarChart({data,vKey,color="#FF6B2C",unit="",noDataMsg=""}){
  if(!data?.length||!data.some(d=>d[vKey]>0))return<div style={{textAlign:"center",color:"#555",padding:"14px 0",fontSize:11,fontFamily:"DM Sans,sans-serif"}}>{noDataMsg||"—"}</div>;
  const mx=Math.max(...data.map(d=>d[vKey]||0),1),W=Math.max(38,280/data.length),H=78;
  return<div style={{overflowX:"auto"}}><svg width={data.length*W} height={H+18} style={{minWidth:"100%",display:"block"}}>
    {data.map((d,i)=>{const bh=((d[vKey]||0)/mx)*(H-16);return<g key={i}><rect x={i*W+2} y={H-10-bh} width={W-4} height={Math.max(bh,0)} fill={color} rx={3} opacity={.9}/><text x={i*W+W/2} y={H} textAnchor="middle" fontSize={8} fill="#666">{d.label}</text>{(d[vKey]||0)>0&&<text x={i*W+W/2} y={H-13-bh} textAnchor="middle" fontSize={8} fill={color}>{d[vKey]%1!==0?d[vKey].toFixed(1):d[vKey]}{unit}</text>}</g>;})}
  </svg></div>;
}
function LineChart({data,vKey,color="#FF6B2C",unit=""}){
  const valid=data.filter(d=>d[vKey]>0);
  if(valid.length<2)return<div style={{textAlign:"center",color:"#555",padding:"12px 0",fontSize:11,fontFamily:"DM Sans,sans-serif"}}>—</div>;
  const mx=Math.max(...valid.map(d=>d[vKey])),mn=Math.min(...valid.map(d=>d[vKey]));
  const range=mx-mn||1,W=Math.max(46,260/valid.length),H=68;
  const pts=valid.map((d,i)=>`${i*W+W/2},${H-5-((d[vKey]-mn)/range)*(H-14)}`).join(" ");
  return<div style={{overflowX:"auto"}}><svg width={valid.length*W} height={H+13} style={{minWidth:"100%",display:"block"}}>
    <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    {valid.map((d,i)=><g key={i}><circle cx={i*W+W/2} cy={H-5-((d[vKey]-mn)/range)*(H-14)} r="3" fill={color}/><text x={i*W+W/2} y={H+10} textAnchor="middle" fontSize={7} fill="#666">{d.label}</text><text x={i*W+W/2} y={H-5-((d[vKey]-mn)/range)*(H-14)-6} textAnchor="middle" fontSize={8} fill={color}>{d[vKey]}{unit}</text></g>)}
  </svg></div>;
}

// ─── BADGE TOAST ─────────────────────────────────────────────────────────────
function BadgeToast({badge,onDone,lang}){
  useEffect(()=>{const t=setTimeout(onDone,3200);return()=>clearTimeout(t);},[]);
  return<div style={{position:"fixed",top:64,left:"50%",transform:"translateX(-50%)",zIndex:9999,background:"linear-gradient(135deg,#1a1a2e,#16213e)",border:"2px solid #F59E0B",borderRadius:16,padding:"12px 17px",display:"flex",alignItems:"center",gap:10,boxShadow:"0 8px 28px rgba(245,158,11,.45)",maxWidth:278,width:"90%",animation:"badgePop .4s cubic-bezier(.34,1.56,.64,1)"}}>
    <style>{`@keyframes badgePop{from{opacity:0;transform:translateX(-50%) scale(.5) translateY(-20px)}to{opacity:1;transform:translateX(-50%) scale(1) translateY(0)}}`}</style>
    <span style={{fontSize:27}}>{badge.icon}</span>
    <div><div style={{fontSize:8,color:"#F59E0B",fontFamily:"DM Sans,sans-serif",fontWeight:700,letterSpacing:2}}>BADGE!</div><div style={{fontSize:13,fontFamily:"Bebas Neue,sans-serif",color:"#fff"}}>{tn(badge.label,lang)}</div><div style={{fontSize:9,color:"#aaa",fontFamily:"DM Sans,sans-serif"}}>{tn(badge.desc,lang)}</div></div>
  </div>;
}

// ─── REST TIMER ──────────────────────────────────────────────────────────────
function RestOverlay({onClose,T,accent,notifEnabled,vibPat,lang}){
  const L=LANGS[lang]||LANGS.fr;
  const getInit=()=>{try{const raw=localStorage.getItem("it10-timer");if(raw){const s=JSON.parse(raw);const e=Math.floor((Date.now()-s.startTime)/1000);if(e<s.duration)return{val:s.duration,elapsed:e,state:"running"};if(e>=s.duration)return{val:s.duration,elapsed:s.duration,state:"done"};}return null;}catch{return null;}};
  const init=getInit();
  const[val,setVal]=useState(init?.val||90),[elapsed,setElapsed]=useState(init?.elapsed||0),[state,setState]=useState(init?.state||"idle");
  const ref=useRef();
  useEffect(()=>{
    if(state==="running"){ref.current=setInterval(()=>{setElapsed(e=>{const ne=e+1;if(ne>=val){clearInterval(ref.current);setState("done");localStorage.removeItem("it10-timer");playBeep();vibrate(VIBRATION_PATTERNS[vibPat]?.pattern||[200,100,300]);if(notifEnabled&&"Notification"in window&&Notification.permission==="granted"){try{new Notification("⏱️ IronTrack",{body:"GO! 💪"});}catch{}}return val;}return ne;});},1000);}
    else clearInterval(ref.current);return()=>clearInterval(ref.current);
  },[state,val,notifEnabled,vibPat]);
  const start=v=>{const sv=v||val;setVal(sv);setElapsed(0);setState("running");localStorage.setItem("it10-timer",JSON.stringify({startTime:Date.now(),duration:sv}));};
  const toggle=()=>setState(s=>{if(s==="running"){localStorage.removeItem("it10-timer");return"paused";}localStorage.setItem("it10-timer",JSON.stringify({startTime:Date.now()-(elapsed*1000),duration:val}));return"running";});
  const reset=()=>{setState("idle");setElapsed(0);localStorage.removeItem("it10-timer");};
  const prog=val>0?(elapsed/val)*100:0,R=64,circ=2*Math.PI*R;
  return<div onClick={onClose} style={{position:"absolute",inset:0,background:"rgba(0,0,0,.92)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:200,backdropFilter:"blur(12px)"}}>
    <div onClick={e=>e.stopPropagation()} style={{background:T.card,borderRadius:"20px 20px 0 0",padding:"16px 20px 26px",width:"100%"}}>
      <div style={{width:36,height:4,background:T.border,borderRadius:4,margin:"0 auto 12px"}}/>
      <div style={{textAlign:"center"}}>
        <div style={{fontFamily:"Bebas Neue,sans-serif",fontSize:10,letterSpacing:3,color:T.muted,marginBottom:11}}>{L.rest.toUpperCase().replace("⏱️ ","")}</div>
        <div style={{position:"relative",width:148,height:148,margin:"0 auto 11px"}}>
          <svg width="148" height="148" style={{transform:"rotate(-90deg)"}}><circle cx="74" cy="74" r={R} fill="none" stroke={T.border} strokeWidth="9"/><circle cx="74" cy="74" r={R} fill="none" stroke={state==="done"?"#22C55E":accent} strokeWidth="9" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ*(1-prog/100)} style={{transition:"stroke-dashoffset .9s,stroke .3s"}}/></svg>
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
            {state==="done"?<div style={{fontFamily:"Bebas Neue,sans-serif",fontSize:36,color:"#22C55E",lineHeight:1}}>GO! 💪</div>:<><div style={{fontFamily:"Bebas Neue,sans-serif",fontSize:36,lineHeight:1,color:T.text}}>{fmt(Math.max(0,val-elapsed))}</div><div style={{fontSize:8,color:T.muted,letterSpacing:2,marginTop:2}}>{state==="running"?L.rest.replace("⏱️ ",""):state==="paused"?L.pause:"PRÊT"}</div></>}
          </div>
        </div>
        <div style={{display:"flex",gap:4,justifyContent:"center",marginBottom:10,flexWrap:"wrap"}}>
          {[30,45,60,90,120,180].map(s=><button key={s} onClick={()=>start(s)} style={{padding:"5px 8px",border:`2px solid ${val===s&&state!=="idle"?accent:T.border}`,borderRadius:12,background:val===s&&state!=="idle"?`${accent}22`:T.bg,color:val===s&&state!=="idle"?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:12}}>{s<60?`${s}s`:`${s/60}min`}</button>)}
        </div>
        <div style={{display:"flex",gap:7,justifyContent:"center"}}>
          {state==="idle"||state==="done"?<button onClick={()=>start()} style={{padding:"10px 26px",background:accent,color:"#fff",border:"none",borderRadius:11,fontFamily:"Bebas Neue,sans-serif",fontSize:17,letterSpacing:1,cursor:"pointer",boxShadow:`0 4px 12px ${accent}55`}}>{L.start}</button>:<><button onClick={toggle} style={{padding:"10px 17px",background:accent,color:"#fff",border:"none",borderRadius:11,fontFamily:"Bebas Neue,sans-serif",fontSize:15,cursor:"pointer"}}>{state==="running"?L.pause:L.resume}</button><button onClick={reset} style={{padding:"10px 11px",background:"transparent",color:T.muted,border:`1px solid ${T.border}`,borderRadius:11,fontFamily:"Bebas Neue,sans-serif",fontSize:14,cursor:"pointer"}}>{L.reset}</button></>}
        </div>
      </div>
    </div>
  </div>;
}

// ─── HIIT TIMER ──────────────────────────────────────────────────────────────
function HIITOverlay({onClose,T,accent,vibPat,lang}){
  const[work,setWork]=useState(40),[rest,setRest]=useState(20),[rounds,setRounds]=useState(8);
  const[cur,setCur]=useState(0),[phase,setPhase]=useState("idle"),[elapsed,setElapsed]=useState(0);
  const dur=phase==="work"?work:phase==="rest"?rest:work;
  const ref=useRef();
  useEffect(()=>{
    if(phase==="work"||phase==="rest"){ref.current=setInterval(()=>{setElapsed(e=>{const ne=e+1;if(ne>=dur){clearInterval(ref.current);playBeep();vibrate(VIBRATION_PATTERNS[vibPat]?.pattern||[100,50,100]);if(phase==="work"){setPhase("rest");setElapsed(0);}else{const nx=cur+1;if(nx>=rounds){setPhase("done");}else{setCur(nx);setPhase("work");setElapsed(0);}}return 0;}return ne;});},1000);}
    return()=>clearInterval(ref.current);
  },[phase,dur,cur,rounds,vibPat]);
  const pC=phase==="work"?"#EF4444":phase==="rest"?"#22C55E":accent;
  const prog=dur>0?(elapsed/dur)*100:0;
  return<div onClick={onClose} style={{position:"absolute",inset:0,background:"rgba(0,0,0,.92)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:201,backdropFilter:"blur(12px)"}}>
    <div onClick={e=>e.stopPropagation()} style={{background:T.card,borderRadius:"20px 20px 0 0",padding:"16px 20px 26px",width:"100%"}}>
      <div style={{width:36,height:4,background:T.border,borderRadius:4,margin:"0 auto 12px"}}/>
      <div style={{fontSize:13,fontFamily:"Bebas Neue,sans-serif",letterSpacing:2,textAlign:"center",marginBottom:11}}>⚡ TIMER HIIT</div>
      {(phase==="idle"||phase==="done")&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:7,marginBottom:12}}>
        {[{l:"TRAVAIL",v:work,sv:setWork,max:180},{l:"REPOS",v:rest,sv:setRest,max:120},{l:"ROUNDS",v:rounds,sv:setRounds,max:30}].map(f=><div key={f.l}><div style={{fontSize:8,color:T.muted,letterSpacing:1,fontFamily:"DM Sans,sans-serif",marginBottom:3,textAlign:"center"}}>{f.l}</div><div style={{display:"flex",gap:3,alignItems:"center"}}><button onClick={()=>f.sv(v=>Math.max(5,v-5))} style={{width:22,height:22,background:T.card2,border:`1px solid ${T.border}`,borderRadius:5,cursor:"pointer",color:T.muted,fontSize:12}}>−</button><div style={{flex:1,textAlign:"center",fontFamily:"Bebas Neue,sans-serif",fontSize:16,color:T.text}}>{f.v}{f.l!=="ROUNDS"?"s":""}</div><button onClick={()=>f.sv(v=>Math.min(f.max,v+5))} style={{width:22,height:22,background:T.card2,border:`1px solid ${T.border}`,borderRadius:5,cursor:"pointer",color:T.muted,fontSize:12}}>+</button></div></div>)}
      </div>}
      {(phase==="work"||phase==="rest")&&<div style={{textAlign:"center",marginBottom:11}}>
        <div style={{fontSize:9,letterSpacing:3,color:pC,fontFamily:"Bebas Neue,sans-serif",marginBottom:5}}>{phase==="work"?"🔥 TRAVAIL":"💚 REPOS"} — R{cur+1}/{rounds}</div>
        <div style={{height:7,background:T.card2,borderRadius:4,overflow:"hidden",marginBottom:7}}><div style={{height:"100%",width:`${prog}%`,background:pC,transition:"width 1s linear"}}/></div>
        <div style={{fontSize:46,fontFamily:"Bebas Neue,sans-serif",color:pC,lineHeight:1}}>{fmt(Math.max(0,dur-elapsed))}</div>
      </div>}
      {phase==="done"&&<div style={{textAlign:"center",marginBottom:11}}><div style={{fontSize:32}}>🎉</div><div style={{fontSize:18,fontFamily:"Bebas Neue,sans-serif",color:"#22C55E"}}>TERMINÉ !</div></div>}
      <div style={{display:"flex",gap:7,justifyContent:"center"}}>
        {(phase==="idle"||phase==="done")?<button onClick={()=>{setCur(0);setPhase("work");setElapsed(0);}} style={{padding:"10px 26px",background:"#EF4444",color:"#fff",border:"none",borderRadius:11,fontFamily:"Bebas Neue,sans-serif",fontSize:16,cursor:"pointer"}}>▶ DÉMARRER</button>:<button onClick={()=>{clearInterval(ref.current);setPhase("idle");setCur(0);setElapsed(0);}} style={{padding:"10px 20px",background:T.card2,color:T.text,border:`1px solid ${T.border}`,borderRadius:11,fontFamily:"Bebas Neue,sans-serif",fontSize:14,cursor:"pointer"}}>⏹ ARRÊTER</button>}
      </div>
    </div>
  </div>;
}

// ─── VOICE LOGGER ────────────────────────────────────────────────────────────
function VoiceLogger({T,accent,lang,onLog}){
  const[active,setActive]=useState(false),[transcript,setTranscript]=useState(""),[result,setResult]=useState("");
  const recRef=useRef();
  const L=LANGS[lang]||LANGS.fr;
  const parseVoice=(text)=>{
    const t=text.toLowerCase();
    const repPatterns=[/(\d+)\s*r[eé]p/,/(\d+)\s*fois/,/(\d+)\s*rep/,/(\d+)\s*times/,/(\d+)\s*veces/];
    const wPatterns=[/(\d+(?:[.,]\d+)?)\s*k(?:ilo|g)/,/(\d+(?:[.,]\d+)?)\s*pounds?/,/(\d+(?:[.,]\d+)?)\s*lbs?/];
    let reps=null,weight=null;
    for(const p of repPatterns){const m=t.match(p);if(m){reps=parseInt(m[1]);break;}}
    for(const p of wPatterns){const m=t.match(p);if(m){weight=parseFloat(m[1].replace(",","."));break;}}
    return{reps,weight};
  };
  const startListening=()=>{
    if(!("webkitSpeechRecognition"in window||"SpeechRecognition"in window)){setResult("❌ Navigateur non supporté.");return;}
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    const rec=new SR();
    rec.lang=lang==="en"?"en-US":lang==="es"?"es-ES":"fr-FR";
    rec.continuous=false;rec.interimResults=false;
    rec.onresult=e=>{const t=e.results[0][0].transcript;setTranscript(t);const{reps,weight}=parseVoice(t);if(reps||weight){onLog({reps,weight});setResult(`✅ ${reps||"?"}r × ${weight||"?"}kg`);vibrate([100,50,100]);}else{setResult("❓ Pas compris. Réessaie.");}};
    rec.onerror=()=>setResult("❌ Erreur micro.");
    rec.onend=()=>setActive(false);
    recRef.current=rec;
    rec.start();setActive(true);setTranscript("");setResult("");
  };
  const stop=()=>{try{recRef.current?.stop();}catch{}setActive(false);};
  return<div style={{background:T.card2,borderRadius:11,padding:12,marginBottom:9}}>
    <div style={{fontSize:13,letterSpacing:1,marginBottom:8,fontWeight:600,fontFamily:"DM Sans,sans-serif"}}>{L.voice}</div>
    <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,marginBottom:8}}>{L.voiceHint}</div>
    <button onClick={active?stop:startListening} style={{width:"100%",background:active?"#EF4444":accent,color:"#fff",border:"none",borderRadius:9,padding:"10px",fontFamily:"Bebas Neue,sans-serif",fontSize:15,cursor:"pointer",letterSpacing:.5,display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
      {active?<><span style={{animation:"pulse 1s infinite",display:"inline-block"}}>⬤</span>{L.voiceStop}</>:<>{L.voice} LOGGER</>}
    </button>
    {transcript&&<div style={{marginTop:6,fontFamily:"DM Sans,sans-serif",fontSize:11,color:T.muted}}>"{transcript}"</div>}
    {result&&<div style={{marginTop:4,fontFamily:"DM Sans,sans-serif",fontSize:12,color:result.startsWith("✅")?"#22C55E":"#EF4444",fontWeight:600}}>{result}</div>}
  </div>;
}

// ─── AI COACH ────────────────────────────────────────────────────────────────
function AICoach({T,accent,sessions,cardioLog,pr,profile,enabled,onToggle,onUsed,lang}){
  const[advice,setAdvice]=useState(""),[loading,setLoading]=useState(false),[source,setSource]=useState("");
  const L=LANGS[lang]||LANGS.fr;
  const offlineAdvice=useCallback(()=>{
    const tips=[];
    const obj=profile?.objective||"mass";
    const w=+profile?.weight||75;
    const weekAgo=new Date();weekAgo.setDate(weekAgo.getDate()-7);
    const weekS=sessions.filter(s=>new Date(s.date)>weekAgo).length;
    const weekC=cardioLog.filter(c=>new Date(c.date)>weekAgo).length;
    const prCount=Object.keys(pr).length;
    const totalKg=sessions.reduce((a,s)=>a+(s.totalKg||0),0);
    const avgKg=sessions.length>0?Math.round(totalKg/sessions.length):0;
    if(weekS===0)tips.push(lang==="en"?"🚨 No session this week! Get back in there.":lang==="es"?"🚨 ¡Sin sesión esta semana! Vuelve al gym.":"🚨 Aucune séance cette semaine ! Reprends dès aujourd'hui.");
    else if(weekS<3)tips.push(lang==="en"?`📅 ${weekS} session(s) this week. Aim for 3-4.`:lang==="es"?`📅 ${weekS} sesión(es) esta semana. Apunta a 3-4.`:`📅 ${weekS} séance(s) cette semaine. Vise 3-4.`);
    else tips.push(lang==="en"?`✅ ${weekS} sessions this week — great consistency!`:lang==="es"?`✅ ${weekS} sesiones esta semana — ¡gran regularidad!`:`✅ ${weekS} séances cette semaine — excellente régularité !`);
    const objTips={mass:{fr:`💪 Prise de masse : vise ${Math.round(w*2)}g de protéines/jour. Priorise bench, squat, row.`,en:`💪 Muscle gain: aim for ${Math.round(w*2)}g protein/day. Focus on bench, squat, row.`,es:`💪 Volumen: busca ${Math.round(w*2)}g proteínas/día. Prioriza press, sentadilla, remo.`},cut:{fr:`🔥 Sèche : déficit calorique + maintien des charges. Ajoute ${weekC<2?"2-3":"plus de"} cardios/semaine.`,en:`🔥 Cut: caloric deficit + maintain weights. Add ${weekC<2?"2-3":"more"} cardio/week.`,es:`🔥 Definición: déficit calórico + mantener cargas. Añade ${weekC<2?"2-3":"más"} cardios/semana.`},strength:{fr:`⚡ Force : si tu fais +6 reps sur tes exercices principaux, augmente la charge de 2.5-5 kg.`,en:`⚡ Strength: if you do 6+ reps on main exercises, increase load by 2.5-5 kg.`,es:`⚡ Fuerza: si haces +6 reps en ejercicios principales, sube el peso 2.5-5 kg.`},cardio:{fr:`🏃 Cardio : vise 150 min zone 2/semaine. Tu en es à ~${weekC*30} min.`,en:`🏃 Cardio: aim for 150 min zone 2/week. You're at ~${weekC*30} min.`,es:`🏃 Cardio: 150 min zona 2/semana. Llevas ~${weekC*30} min.`},wellness:{fr:`🌟 Bien-être : alterne gym et mobilité. Une séance de stretching par semaine améliore tes perfs.`,en:`🌟 Wellness: alternate gym and mobility. One stretching session/week boosts performance.`,es:`🌟 Bienestar: alterna gym y movilidad. Una sesión de estiramiento/semana mejora el rendimiento.`}};
    tips.push((objTips[obj]||objTips.mass)[lang]||(objTips[obj]||objTips.mass).fr);
    if(prCount===0)tips.push(lang==="en"?"🎯 No PR yet. Start noting your current weights.":lang==="es"?"🎯 Sin récords aún. Empieza a anotar tus pesos.":"🎯 Aucun PR encore. Commence par noter tes charges actuelles.");
    else tips.push(lang==="en"?`🏆 ${prCount} personal records — impressive! Focus on your weak points.`:lang==="es"?`🏆 ${prCount} récords personales. ¡Impresionante! Trabaja tus puntos débiles.`:`🏆 ${prCount} records personnels. Focus sur tes points faibles.`);
    if(avgKg>0)tips.push(lang==="en"?`📊 Average volume per session: ${avgKg} kg.`:lang==="es"?`📊 Volumen medio por sesión: ${avgKg} kg.`:`📊 Volume moyen par séance : ${avgKg} kg.`);
    return tips.join("\n\n");
  },[sessions,cardioLog,pr,profile,lang]);

  const getAdvice=async()=>{
    setLoading(true);setAdvice("");setSource("");
    try{
      const stats={sessions:sessions.length,weekSessions:sessions.filter(s=>{const d=new Date();d.setDate(d.getDate()-7);return new Date(s.date)>d;}).length,topPRs:Object.entries(pr).slice(0,5).map(([id,v])=>({id,weight:v.weight})),objective:profile?.objective||"mass",weight:profile?.weight,totalCardio:cardioLog.length,lang};
      const resp=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:600,messages:[{role:"user",content:`Fitness coach. Give 4 personalized short tips in ${lang==="en"?"English":lang==="es"?"Spanish":"French"} using bullet points with emojis. Data: ${JSON.stringify(stats)}`}]})});
      if(!resp.ok)throw new Error();
      const data=await resp.json();
      const text=data?.content?.[0]?.text;
      if(!text)throw new Error();
      setAdvice(text);setSource(lang==="en"?"Online AI 🌐":lang==="es"?"IA en línea 🌐":"IA en ligne 🌐");
    }catch{setAdvice(offlineAdvice());setSource(lang==="en"?"Local analysis 📱":lang==="es"?"Análisis local 📱":"Analyse locale 📱");}
    onUsed();setLoading(false);
  };
  if(!enabled)return<div style={{background:T.card2,borderRadius:11,padding:13,textAlign:"center"}}><div style={{fontSize:16,marginBottom:5}}>🤖</div><div style={{fontSize:11,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:9}}>{L.aiCoach} désactivé.</div><button onClick={onToggle} style={{background:accent,color:"#fff",border:"none",borderRadius:8,padding:"7px 16px",fontFamily:"Bebas Neue,sans-serif",fontSize:13,cursor:"pointer"}}>ACTIVER</button></div>;
  return<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:14}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><div style={{fontSize:12,letterSpacing:1}}>{L.aiCoach} {source&&<span style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{source}</span>}</div><button onClick={onToggle} style={{background:"rgba(239,68,68,.1)",border:"1px solid rgba(239,68,68,.3)",borderRadius:6,padding:"3px 7px",cursor:"pointer",color:"#EF4444",fontFamily:"Bebas Neue,sans-serif",fontSize:8}}>OFF</button></div>
    {!advice&&!loading&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,marginBottom:8,lineHeight:1.5}}>{lang==="en"?"Works offline too!":lang==="es"?"¡Funciona sin conexión!":"Fonctionne aussi hors ligne !"}</div>}
    {loading&&<div style={{textAlign:"center",padding:"12px 0"}}><div style={{fontSize:18,animation:"spin 1s linear infinite",display:"inline-block"}}>⚙️</div></div>}
    {advice&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:11,color:T.text,lineHeight:1.7,marginBottom:8,whiteSpace:"pre-wrap"}}>{advice}</div>}
    <button onClick={getAdvice} disabled={loading} style={{width:"100%",background:loading?"#333":accent,color:"#fff",border:"none",borderRadius:8,padding:"12px",fontFamily:"Bebas Neue,sans-serif",fontSize:13,cursor:loading?"wait":"pointer",opacity:loading?.6:1}}>
      {loading?"⚙️...":"🤖 "+ (lang==="en"?"GET MY TIPS":lang==="es"?"OBTENER CONSEJOS":"MES CONSEILS")}
    </button>
  </div>;
}

// ─── PDF EXPORT ───────────────────────────────────────────────────────────────
function exportPDF(sessions, cardioLog, pr, profile, earnedBadges, lang) {
  const L = LANGS[lang]||LANGS.fr;
  const totalKg = sessions.reduce((a,s)=>a+(s.totalKg||0),0);
  const totalKcalGym = sessions.reduce((a,s)=>a+(s.kcalBurned||0),0);
  const totalKcalCardio = cardioLog.reduce((a,c)=>a+(c.kcal||0),0);
  const now = new Date().toLocaleDateString(lang==="en"?"en-US":lang==="es"?"es-ES":"fr-FR",{day:"2-digit",month:"long",year:"numeric"});
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>IronTrack V10 — ${now}</title>
  <style>body{font-family:Arial,sans-serif;padding:32px;color:#111;max-width:800px;margin:0 auto;}h1{color:#FF6B2C;font-size:28px;border-bottom:3px solid #FF6B2C;padding-bottom:8px;}h2{color:#333;font-size:18px;margin-top:28px;}table{width:100%;border-collapse:collapse;margin:12px 0;}th{background:#FF6B2C;color:#fff;padding:8px 12px;text-align:left;font-size:13px;}td{padding:7px 12px;border-bottom:1px solid #ddd;font-size:12px;}.stat{display:inline-block;background:#f5f5f5;border-radius:8px;padding:12px 20px;margin:6px;text-align:center;}.stat-val{font-size:28px;font-weight:bold;color:#FF6B2C;}.stat-lbl{font-size:11px;color:#666;margin-top:4px;}.badge{display:inline-block;margin:4px;font-size:14px;}@media print{body{padding:16px;}}</style></head><body>
  <h1>⚡ IRONTRACK V10 — ${lang==="en"?"Monthly Report":lang==="es"?"Informe mensual":"Rapport mensuel"}</h1>
  <p style="color:#666;font-size:13px;">${lang==="en"?"Generated on":lang==="es"?"Generado el":"Généré le"} ${now} · ${profile?.name||""}</p>
  <h2>📊 ${lang==="en"?"Statistics":lang==="es"?"Estadísticas":"Statistiques"}</h2>
  <div style="display:flex;flex-wrap:wrap;gap:6px;margin:12px 0;">
    <div class="stat"><div class="stat-val">${sessions.length}</div><div class="stat-lbl">${L.sessions}</div></div>
    <div class="stat"><div class="stat-val">${Math.round(totalKg).toLocaleString()}</div><div class="stat-lbl">${L.totalKg}</div></div>
    <div class="stat"><div class="stat-val">${Math.round(totalKcalGym+totalKcalCardio).toLocaleString()}</div><div class="stat-lbl">${L.kcalBurned}</div></div>
    <div class="stat"><div class="stat-val">${cardioLog.length}</div><div class="stat-lbl">CARDIO</div></div>
    <div class="stat"><div class="stat-val">${Object.keys(pr).length}</div><div class="stat-lbl">PRs</div></div>
    <div class="stat"><div class="stat-val">${earnedBadges.length}</div><div class="stat-lbl">${L.badges.replace("🏆 ","")}</div></div>
  </div>
  <h2>🏆 ${lang==="en"?"Personal Records":lang==="es"?"Récords Personales":"Records Personnels"}</h2>
  <table><thead><tr><th>${lang==="en"?"Exercise":lang==="es"?"Ejercicio":"Exercice"}</th><th>${lang==="en"?"Weight":lang==="es"?"Peso":"Charge"}</th><th>${lang==="en"?"Date":lang==="es"?"Fecha":"Date"}</th></tr></thead><tbody>
  ${Object.entries(pr).map(([id,rec])=>`<tr><td>${id}</td><td>${rec.weight} kg</td><td>${fmtD(rec.date)}</td></tr>`).join("")}
  </tbody></table>
  <h2>📅 ${lang==="en"?"Last 10 Sessions":lang==="es"?"Últimas 10 Sesiones":"10 Dernières Séances"}</h2>
  <table><thead><tr><th>${lang==="en"?"Date":lang==="es"?"Fecha":"Date"}</th><th>Kg</th><th>Kcal</th><th>${lang==="en"?"Duration":lang==="es"?"Duración":"Durée"}</th></tr></thead><tbody>
  ${[...sessions].reverse().slice(0,10).map(s=>`<tr><td>${fmtD(s.date)}</td><td>${s.totalKg}</td><td>${s.kcalBurned||"—"}</td><td>${s.durationMin||"—"} min</td></tr>`).join("")}
  </tbody></table>
  <h2>${L.badges}</h2>
  <div>${earnedBadges.map(b=>`<span class="badge">${b.icon} ${tn(b.label,lang)}</span>`).join("")}</div>
  <p style="margin-top:32px;font-size:11px;color:#999;border-top:1px solid #eee;padding-top:12px;">IronTrack V10 · ${now}</p>
  <script>window.onload=()=>window.print();</script></body></html>`;
  const w = window.open("","_blank");
  if(w){w.document.write(html);w.document.close();}
}

// ─── GOAL EDITOR ─────────────────────────────────────────────────────────────
function GoalEditor({exId,current,T,accent,onSave}){
  const[open,setOpen]=useState(false),[w,setW]=useState(current?.weight||""),[r,setR]=useState(current?.reps||"");
  if(!open)return<button onClick={()=>setOpen(true)} style={{background:"none",border:`1px dashed ${T.border}`,color:T.muted,borderRadius:8,padding:"5px 9px",fontSize:10,cursor:"pointer",fontFamily:"DM Sans,sans-serif",marginBottom:7,width:"100%",textAlign:"left"}}>🎯 {current?`${current.weight}kg × ${current.reps}r`:"Objectif..."}</button>;
  const iS={background:T.bg,border:`1px solid ${T.border}`,color:T.text,borderRadius:7,padding:"7px",fontFamily:"DM Sans,sans-serif",fontSize:14,width:"100%",outline:"none",textAlign:"center"};
  return<div style={{background:T.card2,borderRadius:9,padding:"12px",marginBottom:7}}><div style={{fontSize:10,color:"#3B82F6",marginBottom:6,letterSpacing:1}}>🎯 OBJECTIF</div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:6}}>{[{v:w,sv:setW,l:"KG"},{v:r,sv:setR,l:"REPS"}].map((f,i)=><div key={i}><div style={{fontSize:7,color:T.muted,marginBottom:2,fontFamily:"DM Sans,sans-serif",letterSpacing:1}}>{f.l}</div><input type="number" value={f.v} onChange={e=>f.sv(e.target.value)} style={iS}/></div>)}</div><div style={{display:"flex",gap:5}}><button onClick={()=>{onSave(exId,{weight:+w,reps:+r});setOpen(false);}} style={{flex:1,background:"#3B82F6",color:"#fff",border:"none",borderRadius:7,padding:"7px",fontFamily:"Bebas Neue,sans-serif",fontSize:13,cursor:"pointer"}}>✓</button><button onClick={()=>setOpen(false)} style={{background:"none",border:`1px solid ${T.border}`,color:T.muted,borderRadius:7,padding:"7px 9px",cursor:"pointer",fontSize:12}}>✕</button></div></div>;
}

function CardioFields({form,setForm,iStyle,ct}){
  const f=(k,l,ph)=><div key={k}><div style={{fontSize:7,color:"#5A6070",letterSpacing:1,marginBottom:2,fontFamily:"DM Sans,sans-serif"}}>{l}</div><input type="number" value={form[k]||""} placeholder={ph} onChange={e=>setForm(x=>({...x,[k]:e.target.value}))} style={{...iStyle,textAlign:"center",fontSize:15}}/></div>;
  return<div style={{marginBottom:8}}><div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6,marginBottom:6}}>
    {ct.id==="stairs"&&f("floors","ÉTAGES","10")}
    {ct.id==="elevation"&&f("elev","DÉNIVELÉ (m)","500")}
    {ct.id==="jump_rope"&&f("jumps","SAUTS","500")}
    {ct.id==="boxing"&&f("rounds","ROUNDS","6")}
    {ct.id==="tennis"&&f("rounds","SETS","3")}
    {!["stairs","elevation","hiit_c","yoga","pilates","football","jump_rope","boxing","tennis"].includes(ct.id)&&f("dist","DISTANCE","0")}
    {f("min","MIN","0")}{f("sec","SEC","0")}
  </div>
  {ct.id==="incline_w"&&<div style={{marginBottom:6}}>{f("incline","INCLINAISON (%)","5")}</div>}
  {ct.id==="hiit_c"&&<div style={{marginBottom:6}}>{f("rounds","ROUNDS","8")}</div>}
  {ct.id==="elevation"&&<div style={{marginBottom:6}}>{f("dist","DISTANCE (km)","0")}</div>}
  </div>;
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App(){
  const[tab,setTab]=useState("home");
  const[lang,setLang]=useState(()=>sGet("it10-lang")||"fr");
  const[dark,setDark]=useState(()=>sGet("it10-dark")??true);
  const[accent,setAccent]=useState(()=>sGet("it10-accent")||"#FF6B2C");
  const[vibPat,setVibPat]=useState(()=>sGet("it10-vib")||"medium");
  const[showRest,setShowRest]=useState(false);
  const[showHIIT,setShowHIIT]=useState(false);
  const[gymSub,setGymSub]=useState("upper");
  const[gymGrp,setGymGrp]=useState("all");
  const[selEx,setSelEx]=useState(null);
  const[searchQ,setSearchQ]=useState("");
  const[favorites,setFavorites]=useState(()=>new Set(sGet("it10-favs")||[]));
  const[supersets,setSupersets]=useState(()=>sGet("it10-supersets")||{});
  const[curSets,setCurSets]=useState({});
  const[sessNote,setSessNote]=useState("");
  const[sessStart]=useState(()=>Date.now());
  const[goals,setGoals]=useState(()=>sGet("it10-goals")||{});
  const[sessions,setSessions]=useState(()=>sGet("it10-sessions")||[]);
  const[pr,setPr]=useState(()=>sGet("it10-pr")||{});
  const[cardioType,setCardioType]=useState("run");
  const[swimStyle,setSwimStyle]=useState("crawl");
  const[cardioForm,setCardioForm]=useState({dist:"",floors:"",elev:"",min:"",sec:"",incline:"",note:"",rounds:"",jumps:""});
  const[cardioLog,setCardioLog]=useState(()=>sGet("it10-cardio")||[]);
  const[program,setProgram]=useState(()=>sGet("it10-program")||{0:[],1:[],2:[],3:[],4:[],5:[],6:[]});
  const[planDay,setPlanDay]=useState(()=>{const d=new Date().getDay();return d===0?6:d-1;});
  const[planSub,setPlanSub]=useState("upper");
  const[statsEx,setStatsEx]=useState("bench");
  const[statsView,setStatsView]=useState("weight");
  const[statsMusView,setStatsMusView]=useState("upper");
  const[cardioStatsType,setCardioStatsType]=useState("run");
  const[cardioPeriod,setCardioPeriod]=useState("month");
  const[cardioMetric,setCardioMetric]=useState("dist");
  const[strCat,setStrCat]=useState("all");
  const[strTimer,setStrTimer]=useState({id:null,elapsed:0,running:false});
  const strRef=useRef();
  const[profile,setProfile]=useState(()=>sGet("it10-profile")||{name:"",weight:"",height:"",objective:"mass",photo:"",gender:"male"});
  const[measures,setMeasures]=useState(()=>sGet("it10-measures")||{});
  const[profileTab,setProfileTab]=useState("infos");
  const[badgeToast,setBadgeToast]=useState(null);
  const[badgeDates,setBadgeDates]=useState(()=>sGet("it10-badge-dates")||{});
  const[earnedIds,setEarnedIds]=useState(()=>new Set(Object.keys(sGet("it10-badge-dates")||{})));
  const[notifEnabled,setNotifEnabled]=useState(()=>sGet("it10-notif")||false);
  const[aiEnabled,setAIEnabled]=useState(()=>sGet("it10-ai")??true);
  const[misc,setMisc]=useState(()=>sGet("it10-misc")||{});
  const[bodyEx,setBodyEx]=useState(null);
  const[bap,setBap]=useState(()=>sGet("it10-bap")||{before:"",after:""});
  const[showTemplates,setShowTemplates]=useState(false);
  const[showImbalances,setShowImbalances]=useState(false);
  const[showAutoProgram,setShowAutoProgram]=useState(false);
  const[autoProgramConfig,setAutoProgramConfig]=useState({days:3,weeks:8});
  const[showVoice,setShowVoice]=useState(false);
  const[voiceTargetEx,setVoiceTargetEx]=useState(null);
  const[shareMyCode,setShareMyCode]=useState("");
  const[shareMsg,setShareMsg]=useState("");
  const[shareImpCode,setShareImpCode]=useState("");
  // V14 new state — ALL at top level, never inside render
  const[calMonth,setCalMonth]=useState(()=>new Date());
  const[calDay,setCalDay]=useState(null); // {year,month,day} of selected day
  const[showRoadmap,setShowRoadmap]=useState(false);
  const[autoProgramLevel,setAutoProgramLevel]=useState("intermediate");
  const[ssPicker,setSSPicker]=useState(null); // exId being linked
  // V15 new state
  const[exRestTimes,setExRestTimes]=useState(()=>sGet("it10-exrest")||{});
  const[weightLog,setWeightLog]=useState(()=>sGet("it10-weightlog")||[]);
  const[showPostSelfie,setShowPostSelfie]=useState(false);
  const[postSelfiePhoto,setPostSelfiePhoto]=useState("");
  const[postSelfieAnalysis,setPostSelfieAnalysis]=useState("");
  const[postSelfieLoading,setPostSelfieLoading]=useState(false);
  const[swipeStartX,setSwipeStartX]=useState(null);
  // V16 state — all top-level
  const[selfieGallery,setSelfieGallery]=useState(()=>sGet("it10-selfies")||[]);
  const[customExos,setCustomExos]=useState(()=>sGet("it10-customex")||[]);
  const[showCustomExForm,setShowCustomExForm]=useState(false);
  const[customExForm,setCustomExForm]=useState({name:"",muscle:"",grp:"Perso",icon:"⭐",push:false,pull:false});
  const[journal,setJournal]=useState(()=>sGet("it10-journal")||{});
  const[journalInput,setJournalInput]=useState("");
  const[showJournal,setShowJournal]=useState(false);
  const[weekChallenge,setWeekChallenge]=useState(()=>sGet("it10-challenge")||null);
  const[goals2,setGoals2]=useState(()=>sGet("it10-goals2")||[]);
  const[showGoalForm,setShowGoalForm]=useState(false);
  const[goalForm,setGoalForm]=useState({exId:"bench",target:"",deadline:""});
  const[themeStyle,setThemeStyle]=useState(()=>sGet("it10-themestyle")||"default");
  const[streakRecord,setStreakRecord]=useState(()=>sGet("it10-streakrecord")||0);

  const L=LANGS[lang]||LANGS.fr;
  const daysArr=DAYS[lang]||DAYS.fr;
  const daysFullArr=DAYS_FULL[lang]||DAYS_FULL.fr;

  const STRETCHES=[
    {id:"neck_l",name:"Inclinaison cou",muscle:"Cou",dur:30,icon:"🧠",cat:"upper"},
    {id:"chest_op",name:"Ouverture poitrine",muscle:"Pectoraux",dur:45,icon:"🦅",cat:"upper"},
    {id:"lat_str",name:"Étirement dos",muscle:"Dos",dur:45,icon:"🔝",cat:"upper"},
    {id:"child",name:"Posture enfant",muscle:"Dos/Hanches",dur:60,icon:"🧘",cat:"full"},
    {id:"cat_cow",name:"Chat/Vache",muscle:"Colonne",dur:45,icon:"🐱",cat:"full"},
    {id:"cobra",name:"Cobra",muscle:"Lombaires",dur:40,icon:"🐍",cat:"full"},
    {id:"downdog",name:"Chien tête en bas",muscle:"Full body",dur:45,icon:"🐕",cat:"full"},
    {id:"hip_flex",name:"Hip flexor",muscle:"Psoas",dur:45,icon:"🦵",cat:"lower"},
    {id:"pigeon",name:"Pigeon",muscle:"Fessiers",dur:60,icon:"🕊️",cat:"lower"},
    {id:"hamstring",name:"Ischio assis",muscle:"Ischio",dur:45,icon:"📏",cat:"lower"},
    {id:"quad_st",name:"Quadriceps",muscle:"Quadriceps",dur:30,icon:"🦵",cat:"lower"},
    {id:"calf_w",name:"Mollets mur",muscle:"Mollets",dur:30,icon:"👣",cat:"lower"},
  ];

  useEffect(()=>{sSet("it10-dark",dark);},[dark]);
  useEffect(()=>{sSet("it10-accent",accent);},[accent]);
  useEffect(()=>{sSet("it10-lang",lang);},[lang]);
  useEffect(()=>{sSet("it10-vib",vibPat);},[vibPat]);

  useEffect(()=>{
    if(strTimer.running){strRef.current=setInterval(()=>{setStrTimer(t=>{const ex=STRETCHES.find(s=>s.id===t.id);const maxD=ex?.dur||30;if(t.elapsed+1>=maxD){clearInterval(strRef.current);playBeep();return{...t,elapsed:maxD,running:false};}return{...t,elapsed:t.elapsed+1};});},1000);}
    else clearInterval(strRef.current);
    return()=>clearInterval(strRef.current);
  },[strTimer.running]);

  useEffect(()=>{
    BADGES_DEF.forEach(b=>{
      if(!earnedIds.has(b.id)&&b.check(sessions,cardioLog,pr,profile,measures,misc)){
        setEarnedIds(p=>{const n=new Set(p);n.add(b.id);return n;});
        setBadgeToast(b);
        const nd={...badgeDates,[b.id]:new Date().toISOString()};
        setBadgeDates(nd);sSet("it10-badge-dates",nd);
      }
    });
  },[sessions,cardioLog,pr,profile,measures,misc]);

  const T=dark
    ?{bg:"#080810",card:"#111120",card2:"#181828",border:"#22243a",text:"#F0F0FF",muted:"#636380",input:"#0d0d1e",accent2:`${accent}15`}
    :{bg:"#F2F4F8",card:"#FFFFFF",card2:"#ECEEF5",border:"#D8DCE8",text:"#0E0E20",muted:"#7080A0",input:"#F8F9FC",accent2:`${accent}10`};
  // Apply themeStyle extras
  const cardExtra=themeStyle==="neon"?{boxShadow:`0 0 10px ${accent}28`}:themeStyle==="glass"?{backdropFilter:"blur(10px)",WebkitBackdropFilter:"blur(10px)"}:themeStyle==="minimal"?{borderRadius:8}:{};
  const iStyle={background:T.input,border:`1.5px solid ${T.border}`,color:T.text,borderRadius:12,padding:"11px 12px",fontFamily:"DM Sans,sans-serif",fontSize:15,width:"100%",outline:"none",transition:"border-color .15s"};
  const iStyleSm={background:T.input,border:`1.5px solid ${T.border}`,color:T.text,borderRadius:10,padding:"8px 10px",fontFamily:"DM Sans,sans-serif",fontSize:13,width:"100%",outline:"none"};

  const allEx=useMemo(()=>[...EX.upper,...EX.lower,...customExos],[customExos]);
  const sessionKg=useMemo(()=>Object.values(curSets).reduce((a,s)=>a+calcVol(s),0),[curSets]);
  const sessMin=Math.round((Date.now()-sessStart)/60000);
  const sessKcal=calcKcalGym(sessionKg,Math.max(sessMin,20));
  const now=new Date();
  const monthKg=useMemo(()=>sessions.filter(s=>{const d=new Date(s.date);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();}).reduce((a,s)=>a+(s.totalKg||0),0)+sessionKg,[sessions,sessionKg]);
  const totalKgAll=useMemo(()=>sessions.reduce((a,s)=>a+(s.totalKg||0),0)+sessionKg,[sessions,sessionKg]);
  const totalKcalGym=useMemo(()=>sessions.reduce((a,s)=>a+(s.kcalBurned||0),0),[sessions]);
  const totalKcalCardio=useMemo(()=>cardioLog.reduce((a,c)=>a+(c.kcal||0),0),[cardioLog]);
  const earnedBadges=useMemo(()=>BADGES_DEF.filter(b=>earnedIds.has(b.id)||b.check(sessions,cardioLog,pr,profile,measures,misc)),[sessions,cardioLog,pr,profile,measures,misc,earnedIds]);
  const todayIdx=now.getDay()===0?6:now.getDay()-1;
  const todayPlan=program[todayIdx]||[];
  const todayDone=useMemo(()=>new Set(sessions.filter(s=>s.date.slice(0,10)===todayISO()).flatMap(s=>Object.keys(s.sets||{}))),[sessions]);
  const pending=useMemo(()=>todayPlan.filter(id=>!todayDone.has(id)),[todayPlan,todayDone]);
  const getStreak=useCallback(()=>{let c=0;for(let i=0;i<60;i++){const d=new Date();d.setDate(d.getDate()-i);if(sessions.find(s=>s.date.slice(0,10)===d.toISOString().slice(0,10)))c++;else if(i>0)break;}return c;},[sessions]);
  const streak=getStreak();
  // Update streak record
  useEffect(()=>{if(streak>streakRecord){setStreakRecord(streak);sSet("it10-streakrecord",streak);}},[streak,streakRecord]);
  const weekStart=useMemo(()=>{const d=new Date();d.setDate(d.getDate()-6);return d;},[]);
  const weekSess=useMemo(()=>sessions.filter(s=>new Date(s.date)>=weekStart),[sessions,weekStart]);
  const weekCardio=useMemo(()=>cardioLog.filter(c=>new Date(c.date)>=weekStart),[cardioLog,weekStart]);
  const weekKg=useMemo(()=>weekSess.reduce((a,s)=>a+(s.totalKg||0),0),[weekSess]);
  const weekKcal=useMemo(()=>weekSess.reduce((a,s)=>a+(s.kcalBurned||0),0)+weekCardio.reduce((a,c)=>a+(c.kcal||0),0),[weekSess,weekCardio]);

  // Smart reminder — next session suggestion
  const smartReminder=useMemo(()=>{
    if(sessions.length<3)return null;
    const recent=sessions.slice(-7);
    const gaps=[];
    for(let i=1;i<recent.length;i++){const g=Math.round((new Date(recent[i].date)-new Date(recent[i-1].date))/86400000);gaps.push(g);}
    const avgGap=Math.round(gaps.reduce((a,b)=>a+b,0)/gaps.length);
    const lastDate=new Date(sessions[sessions.length-1].date);
    const suggested=new Date(lastDate);suggested.setDate(suggested.getDate()+avgGap);
    const today=new Date();const diff=Math.round((suggested-today)/86400000);
    if(diff<=0)return{msg:lang==="en"?"Time to train! Based on your rhythm.":lang==="es"?"¡Hora de entrenar! Según tu ritmo.":"C'est l'heure de s'entraîner ! Selon ton rythme.",urgent:true};
    if(diff===1)return{msg:lang==="en"?"Train tomorrow based on your rhythm.":lang==="es"?"Entrena mañana según tu ritmo.":"Entraîne-toi demain selon ton rythme.",urgent:false};
    return null;
  },[sessions,lang]);

  // Imbalances
  const imbalanceData=useMemo(()=>detectImbalances(sessions,allEx,lang),[sessions,allEx,lang]);

  // Heatmap
  const bodyHeatmap=useMemo(()=>{
    const vols={};
    sessions.forEach(sess=>{Object.entries(sess.sets||{}).forEach(([exId,sets])=>{const ex=allEx.find(e=>e.id===exId);if(!ex?.r)return;const vol=calcVol(sets);Object.entries(ex.r).forEach(([reg,int])=>{vols[reg]=(vols[reg]||0)+vol*int;});});});
    const mx=Math.max(...Object.values(vols),1);
    const res={};Object.entries(vols).forEach(([k,v])=>res[k]=v/mx);
    return res;
  },[sessions,allEx]);

  // Cardio chart
  const ctDef=CARDIO_TYPES.find(c=>c.id===cardioStatsType)||CARDIO_TYPES[0];
  const cardioFiltered=useMemo(()=>cardioLog.filter(c=>c.type===cardioStatsType),[cardioLog,cardioStatsType]);
  const getCardioChart=useCallback((period,metric)=>{
    const n2=new Date();
    const getVal=items=>{if(metric==="dist")return items.reduce((a,c)=>a++(c.dist||c.floors||c.elev||c.rounds||c.jumps||0),0);if(metric==="kcal")return items.reduce((a,c)=>a+(c.kcal||0),0);return items.reduce((a,c)=>a+(+c.min||0)*60+(+c.sec||0),0)/60;};
    if(period==="day"){const days=[];for(let i=13;i>=0;i--){const d=new Date(n2);d.setDate(d.getDate()-i);days.push(d.toISOString().slice(0,10));}return days.map(day=>({label:day.slice(5),[metric]:+getVal(cardioFiltered.filter(c=>c.date.slice(0,10)===day)).toFixed(1)}));}
    if(period==="month"){const months=[];for(let i=11;i>=0;i--){const d=new Date(n2.getFullYear(),n2.getMonth()-i,1);months.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`);}return months.map(mo=>{const d2=new Date(mo+"-01");return{label:d2.toLocaleDateString(lang==="en"?"en-US":lang==="es"?"es-ES":"fr-FR",{month:"short"}),[metric]:+getVal(cardioFiltered.filter(c=>c.date.slice(0,7)===mo)).toFixed(1)};});}
    const years=[];for(let y=n2.getFullYear()-3;y<=n2.getFullYear();y++)years.push(y);
    return years.map(y=>({label:`${y}`,[metric]:+getVal(cardioFiltered.filter(c=>new Date(c.date).getFullYear()===y)).toFixed(1)}));
  },[cardioFiltered,lang]);

  const exStats=useMemo(()=>sessions.filter(s=>(s.sets?.[statsEx]||[]).length>0).map(s=>({label:fmtD(s.date),weight:Math.max(0,...(s.sets[statsEx]||[]).map(x=>+(x.weight)||0)),volume:calcVol(s.sets[statsEx]||[])})).slice(-12),[sessions,statsEx]);
  const musGroupStats=useCallback(view=>(view==="upper"?["Pectoraux","Épaules","Dos","Biceps","Triceps","Avant-bras"]:["Quadriceps","Ischio","Fessiers","Fentes","Mollets"]).map(grp=>{const exs=EX[view].filter(e=>e.grp===grp);const vol=sessions.reduce((t,sess)=>t+exs.reduce((a,ex)=>a+calcVol(sess.sets?.[ex.id]||[]),0),0)+exs.reduce((a,ex)=>a+calcVol(curSets[ex.id]||[]),0);return{label:grp.length>7?grp.slice(0,6)+"…":grp,vol:Math.round(vol)};}),[sessions,curSets]);

  // Actions
  const addSet=useCallback(id=>setCurSets(p=>({...p,[id]:[...(p[id]||[]),{reps:"",weight:"",done:false,note:""}]})),[]);
  const updSet=useCallback((id,i,f,v)=>setCurSets(p=>{const c=[...(p[id]||[])];c[i]={...c[i],[f]:v};return{...p,[id]:c};}),[]);
  const delSet=useCallback((id,i)=>setCurSets(p=>{const c=[...(p[id]||[])];c.splice(i,1);return{...p,[id]:c};}),[]);
  const finishSession=useCallback(()=>{
    if(sessionKg===0)return;
    try{
      const kcalBurned=calcKcalGym(sessionKg,Math.max(sessMin,20));
      // Trim notes from sets to save space before storing
      const trimmedSets={};
      Object.entries(curSets).forEach(([id,sets])=>{
        trimmedSets[id]=sets.map(s=>({reps:s.reps,weight:s.weight,done:s.done}));
      });
      const sess={id:Date.now(),date:new Date().toISOString(),sets:trimmedSets,totalKg:sessionKg,note:sessNote,kcalBurned,durationMin:Math.max(sessMin,20)};
      const newPr={...pr};let gotPR=false;
      Object.entries(curSets).forEach(([id,sets])=>{const mx=Math.max(0,...sets.map(s=>+(s.weight)||0));if(mx>0&&(!newPr[id]||mx>newPr[id].weight)){newPr[id]={weight:mx,date:new Date().toISOString()};gotPR=true;}});
      const newS=[...sessions,sess].slice(-500); // max 500 sessions
      setSessions(newS);
      const saved=sSet("it10-sessions",newS);
      if(!saved){
        // Storage full — keep only last 100 sessions
        const trimS=newS.slice(-100);
        setSessions(trimS);
        sSet("it10-sessions",trimS);
      }
      setPr(newPr);sSet("it10-pr",newPr);
      setCurSets({});setSessNote("");
      if(gotPR)playPR();else playBeep();
      setShowPostSelfie(true);setPostSelfiePhoto("");setPostSelfieAnalysis("");
    }catch(e){
      console.error("Finish session error:",e);
      setCurSets({});setSessNote("");
    }
  },[sessionKg,sessMin,curSets,sessNote,sessions,pr]);
  const deleteSess=useCallback(id=>{const ns=sessions.filter(s=>s.id!==id);setSessions(ns);sSet("it10-sessions",ns);},[sessions]);
  const saveGoal=useCallback((id,g)=>{const ng={...goals,[id]:g};setGoals(ng);sSet("it10-goals",ng);},[goals]);
  const logCardio=useCallback(()=>{
    try{
      const ct=CARDIO_TYPES.find(c=>c.id===cardioType)||CARDIO_TYPES[0];
      const kcal=calcKcalCardio(ct,cardioForm,+profile.weight||75);
      const entry={...cardioForm,type:ct.id,swimStyle:ct.id==="swim"?swimStyle:undefined,kcal,id:Date.now(),date:new Date().toISOString()};
      const nl=[...cardioLog,entry].slice(-200); // max 200 entrées cardio
      setCardioLog(nl);
      const saved=sSet("it10-cardio",nl);
      if(!saved){
        // Storage full — try saving only last 50
        const nl2=nl.slice(-50);
        setCardioLog(nl2);
        sSet("it10-cardio",nl2);
      }
      setCardioForm({dist:"",floors:"",elev:"",min:"",sec:"",incline:"",note:"",rounds:"",jumps:""});
    }catch(e){
      console.error("Cardio save error:",e);
      // Reset form even on error so UI doesn't freeze
      setCardioForm({dist:"",floors:"",elev:"",min:"",sec:"",incline:"",note:"",rounds:"",jumps:""});
    }
  },[cardioType,cardioForm,swimStyle,cardioLog,profile.weight]);
  const deleteCardio=useCallback(id=>{const nl=cardioLog.filter(c=>c.id!==id);setCardioLog(nl);sSet("it10-cardio",nl);},[cardioLog]);
  const toggleProg=useCallback((di,id)=>{const day=program[di]||[];const np={...program,[di]:day.includes(id)?day.filter(e=>e!==id):[...day,id]};setProgram(np);sSet("it10-program",np);},[program]);
  const saveProfile=useCallback(p=>{setProfile(p);sSet("it10-profile",p);},[]);
  const toggleFav=useCallback(id=>{const nf=new Set(favorites);nf.has(id)?nf.delete(id):nf.add(id);setFavorites(nf);sSet("it10-favs",[...nf]);},[favorites]);
  const loadTemplate=useCallback(t=>{const np={...program,[planDay]:[...t.exos.filter(id=>allEx.find(e=>e.id===id))]};setProgram(np);sSet("it10-program",np);setShowTemplates(false);const nm={...misc,templateUsed:true};setMisc(nm);sSet("it10-misc",nm);},[program,planDay,allEx,misc]);
  const applyAutoProgram=useCallback(()=>{
    const lv=LEVELS.find(l=>l.id===autoProgramLevel)||LEVELS[2];
    const schedules={2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,4,5],6:[0,1,2,3,4,5]};
    const days=schedules[Math.min(autoProgramConfig.days,6)]||schedules[3];
    const byObj={mass:["push","pull","legs","push","pull","legs"],strength:["strength","strength","legs","strength","strength","legs"],cut:["fullbody","fullbody","fullbody","fullbody","fullbody","fullbody"],recomp:["upper","legs","upper","legs","fullbody","fullbody"],cardio:["fullbody","fullbody","fullbody","fullbody","fullbody","fullbody"],wellness:["upper","legs","fullbody","upper","legs","fullbody"]};
    const tplOrder=["beginner","returning"].includes(autoProgramLevel)?Array(6).fill("fullbody"):(byObj[profile.objective||"mass"]||byObj.mass);
    const np={0:[],1:[],2:[],3:[],4:[],5:[],6:[]};
    days.forEach((dayIdx,i)=>{const tplId=tplOrder[i%tplOrder.length];const tpl=TEMPLATES.find(t=>t.id===tplId);np[dayIdx]=tpl?[...tpl.exos]:[];});
    setProgram(np);sSet("it10-program",np);setShowAutoProgram(false);const nm={...misc,templateUsed:true};setMisc(nm);sSet("it10-misc",nm);
  },[profile.objective,autoProgramConfig,autoProgramLevel,misc]);

  const uGroups=["all","⭐ Favoris",...[...new Set(EX.upper.map(e=>e.grp))]];
  const lGroups=["all","⭐ Favoris",...[...new Set(EX.lower.map(e=>e.grp))]];
  const filteredEx=useMemo(()=>{let r=EX[gymSub];if(gymGrp==="⭐ Favoris")r=r.filter(e=>favorites.has(e.id));else if(gymGrp!=="all")r=r.filter(e=>e.grp===gymGrp);if(searchQ.trim())r=r.filter(e=>tn(e.name,lang).toLowerCase().includes(searchQ.toLowerCase())||e.muscle.toLowerCase().includes(searchQ.toLowerCase()));return r;},[gymSub,gymGrp,searchQ,favorites,lang]);

  const TABS=[{id:"home",icon:"🏠",label:L.home},{id:"gym",icon:"🏋️",label:L.gym},{id:"cardio",icon:"🏃",label:L.cardio},{id:"stats",icon:"📊",label:L.stats},{id:"profil",icon:"👤",label:L.profil}];

  return(
    <div style={{height:"100vh",background:T.bg,color:T.text,fontFamily:"Bebas Neue,sans-serif",display:"flex",flexDirection:"column",overflow:"hidden",WebkitFontSmoothing:"antialiased"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}::-webkit-scrollbar{width:2px}::-webkit-scrollbar-thumb{background:${accent}66;border-radius:2px}@keyframes si{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}.si{animation:si .18s ease forwards;}@keyframes prp{0%{transform:scale(1)}50%{transform:scale(1.35)}100%{transform:scale(1)}}.pr-pop{animation:prp .4s ease;}@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}@keyframes fire{from{transform:scale(1) rotate(-4deg)}to{transform:scale(1.18) rotate(4deg)}}input:focus{border-color:${accent}!important;}input::-webkit-inner-spin-button{opacity:.25}select option{background:#111120}button{-webkit-user-select:none;user-select:none}`}</style>

      {badgeToast&&<BadgeToast badge={badgeToast} onDone={()=>setBadgeToast(null)} lang={lang}/>}

      {/* Body schema popup */}
      {bodyEx&&<div onClick={()=>setBodyEx(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.88)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300,padding:"0 14px"}}>
        <div onClick={e=>e.stopPropagation()} style={{background:T.card,borderRadius:16,padding:16,width:"100%",maxWidth:340}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div><div style={{fontSize:15}}>{bodyEx.icon} {tn(bodyEx.name,lang)}</div><div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{bodyEx.muscle}</div></div>
            <button onClick={()=>setBodyEx(null)} style={{background:"none",border:"none",color:T.muted,cursor:"pointer",fontSize:18}}>✕</button>
          </div>
          <BodySVG highlights={bodyEx.r||{}} mode="exercise" gender={profile.gender||"male"} accent={accent} T={T} lang={lang}/>
        </div>
      </div>}

      {/* HEADER */}
      <div style={{background:T.bg,borderBottom:`1px solid ${T.border}`,padding:"10px 14px 9px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:32,height:32,background:`linear-gradient(135deg,${accent},${accent}cc)`,borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,boxShadow:`0 2px 8px ${accent}44`}}>⚡</div>
          <div style={{lineHeight:1}}>
            <div style={{fontSize:19,letterSpacing:3,fontFamily:"Bebas Neue,sans-serif"}}><span style={{color:T.text}}>IRON</span><span style={{color:accent}}>TRACK</span></div>
            {profile.name&&<div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif",marginTop:1}}>Salut {profile.name} 👋</div>}
          </div>
        </div>
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          {streak>=2&&<div style={{background:"rgba(245,158,11,.12)",border:"1px solid rgba(245,158,11,.25)",borderRadius:8,padding:"4px 8px",display:"flex",alignItems:"center",gap:3}}>
            <span style={{fontSize:14,animation:streak>=7?"fire 0.8s ease-in-out infinite alternate":"none",display:"inline-block"}}>{streak>=7?"🔥":"⚡"}</span>
            <div style={{lineHeight:1}}>
              <div style={{fontSize:12,color:"#F59E0B",fontFamily:"Bebas Neue,sans-serif"}}>{streak}j</div>
              {streakRecord>streak&&<div style={{fontSize:7,color:"#F59E0B77",fontFamily:"DM Sans,sans-serif"}}>rec:{streakRecord}</div>}
            </div>
          </div>}
          {sessionKg>0&&<button onClick={()=>setShowRest(true)} style={{background:`${accent}15`,border:`1px solid ${accent}40`,borderRadius:8,padding:"4px 7px",cursor:"pointer",color:accent,fontFamily:"DM Sans,sans-serif",fontSize:9,fontWeight:600,lineHeight:1.4,textAlign:"center"}}>
            ⏱️ {sessionKg}kg<br/><span style={{fontSize:8,color:"#F59E0B"}}>~{sessKcal}kcal</span>
          </button>}
          <div style={{width:30,height:30,borderRadius:"50%",background:T.card2,border:`2px solid ${T.border}`,overflow:"hidden",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}} onClick={()=>setTab("profil")}>
            {profile.photo?<img src={profile.photo} style={{width:"100%",height:"100%",objectFit:"cover"}} alt=""/>:<span style={{fontSize:12}}>👤</span>}
          </div>
          <button onClick={()=>setDark(d=>!d)} style={{width:30,height:30,background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",justifyContent:"center"}}>{dark?"☀️":"🌙"}</button>
        </div>
      </div>

      {pending.length>0&&tab==="gym"&&<div style={{background:`${accent}0c`,borderBottom:`1px solid ${accent}25`,padding:"6px 14px",display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
        <span style={{fontSize:12}}>📋</span>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:9,color:accent,letterSpacing:1.5,fontFamily:"Bebas Neue,sans-serif"}}>PROGRAMME DU JOUR</div>
          <div style={{fontSize:10,color:T.muted,fontFamily:"DM Sans,sans-serif",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginTop:1}}>{pending.map(id=>tn(allEx.find(e=>e.id===id)?.name||"",lang)).filter(Boolean).join(" · ")}</div>
        </div>
        <span style={{background:accent,color:"#fff",fontSize:8,fontFamily:"DM Sans,sans-serif",fontWeight:700,padding:"2px 5px",borderRadius:8,flexShrink:0}}>{pending.length}</span>
      </div>}

      {/* POST-SELFIE OVERLAY */}
      {showPostSelfie&&<div style={{position:"absolute",inset:0,background:"rgba(0,0,0,.96)",zIndex:500,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"20px 16px"}}>
        <div style={{fontSize:40,marginBottom:8}}>🎉</div>
        <div style={{fontSize:22,fontFamily:"Bebas Neue,sans-serif",letterSpacing:2,color:"#22C55E",marginBottom:4}}>SÉANCE TERMINÉE !</div>
        <div style={{fontSize:11,color:"#888",fontFamily:"DM Sans,sans-serif",marginBottom:18,textAlign:"center"}}>Prends une photo post-séance pour voir ton état du jour</div>
        {!postSelfiePhoto&&<div style={{width:180,height:180,background:"#1a1a2e",borderRadius:16,border:`2px dashed ${accent}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:"pointer",marginBottom:16}} onClick={()=>document.getElementById("selfie-input").click()}>
          <div style={{fontSize:36,marginBottom:6}}>📸</div>
          <div style={{fontSize:10,color:"#888",fontFamily:"DM Sans,sans-serif"}}>Appuie pour prendre une photo</div>
          <input id="selfie-input" type="file" accept="image/*" capture="user" style={{display:"none"}} onChange={e=>{const f=e.target.files?.[0];if(f){const r=new FileReader();r.onload=ev=>setPostSelfiePhoto(ev.target.result);r.readAsDataURL(f);}}}/>
        </div>}
        {postSelfiePhoto&&<div style={{width:180,height:180,borderRadius:16,overflow:"hidden",marginBottom:12,border:`3px solid ${accent}`}}>
          <img src={postSelfiePhoto} style={{width:"100%",height:"100%",objectFit:"cover"}} alt="selfie"/>
        </div>}
        {postSelfiePhoto&&!postSelfieAnalysis&&<button onClick={async()=>{
          setPostSelfieLoading(true);
          const phrases=[
            "😤 Tu ressembles à quelqu'un qui vient de soulever une voiture — respect absolu !",
            "🔥 Cette tête dit clairement : 'Je vais manger 200g de poulet maintenant.'",
            "💪 Look de guerrier post-séance. Les protéines n'ont qu'à bien se tenir !",
            "😅 Tu as l'air épuisé mais satisfait — exactement comme il faut !",
            "🏆 Cette tête de champion ! Les muscles savent ce qui vient de se passer.",
            "⚡ L'expression de quelqu'un qui a tout donné. Le canapé va être ta récompense !",
            "🎯 Regard de feu, corps en feu — séance validée avec mention très bien !",
            "🌟 Tu dégages une énergie de 'j'ai besoin d'une douche et de protéines' — parfait !",
          ];
          try{
            const resp=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:200,messages:[{role:"user",content:[{type:"image",source:{type:"base64",media_type:"image/jpeg",data:postSelfiePhoto.split(",")[1]}},{type:"text",text:"Regarde cette photo post-séance de gym. Fais une analyse drôle, fun et bienveillante en 1-2 phrases max (style coach fun). Commence directement par l'analyse, sois original et utilise des emojis."}]}]})});
            const data=await resp.json();
            setPostSelfieAnalysis(data?.content?.[0]?.text||phrases[Math.floor(Math.random()*phrases.length)]);
          }catch{setPostSelfieAnalysis(phrases[Math.floor(Math.random()*phrases.length)]);}
          setPostSelfieLoading(false);
        }} disabled={postSelfieLoading} style={{background:accent,color:"#fff",border:"none",borderRadius:10,padding:"10px 20px",fontFamily:"Bebas Neue,sans-serif",fontSize:14,cursor:"pointer",marginBottom:12,opacity:postSelfieLoading?.7:1}}>
          {postSelfieLoading?"🤔 ANALYSE EN COURS...":"🤖 ANALYSER MA TÊTE"}
        </button>}
        {postSelfieAnalysis&&<div style={{background:"rgba(255,107,44,.1)",border:`1px solid ${accent}44`,borderRadius:12,padding:"12px 16px",marginBottom:16,maxWidth:300,fontFamily:"DM Sans,sans-serif",fontSize:13,color:"#fff",textAlign:"center",lineHeight:1.5}}>{postSelfieAnalysis}</div>}
        <div style={{display:"flex",gap:8}}>
          {postSelfiePhoto&&<button onClick={()=>{
            try{
              // Photos stored separately to avoid localStorage quota crash
              const photoId="it10-photo-"+Date.now();
              photoSet(photoId, postSelfiePhoto);
              // Gallery: store ID only, not full base64
              const entry={id:Date.now(),date:new Date().toISOString(),photoId,analysis:postSelfieAnalysis,kg:sessions[sessions.length-1]?.totalKg||0};
              const ng=[...selfieGallery,entry].slice(-15);
              setSelfieGallery(ng);sSet("it10-selfies",ng);
              // Session: store ID only
              if(sessions.length>0){
                const ns=[...sessions];
                ns[ns.length-1]={...ns[ns.length-1],photoId,photoAnalysis:postSelfieAnalysis};
                setSessions(ns);sSet("it10-sessions",ns);
              }
            }catch(e){console.warn("Save selfie failed",e);}
            setShowPostSelfie(false);
          }} style={{background:accent,color:"#fff",border:"none",borderRadius:10,padding:"10px 20px",fontFamily:"Bebas Neue,sans-serif",fontSize:13,cursor:"pointer"}}>💾 SAUVEGARDER</button>}
          <button onClick={()=>setShowPostSelfie(false)} style={{background:T.card2,color:T.text,border:`1px solid ${T.border}`,borderRadius:10,padding:"10px 24px",fontFamily:"Bebas Neue,sans-serif",fontSize:13,cursor:"pointer"}}>FERMER</button>
        </div>
      </div>}

      <div style={{flex:1,overflowY:"auto",padding:"10px 13px 8px",position:"relative"}}
        onTouchStart={e=>setSwipeStartX(e.touches[0].clientX)}
        onTouchEnd={e=>{
          if(swipeStartX===null)return;
          const dx=e.changedTouches[0].clientX-swipeStartX;
          const TABS2=["home","gym","cardio","stats","profil"];
          if(Math.abs(dx)>55){const ci=TABS2.indexOf(tab);const ni=dx<0?Math.min(ci+1,4):Math.max(ci-1,0);if(ni!==ci)setTab(TABS2[ni]);}
          setSwipeStartX(null);
        }}>

        {/* HOME */}
        {tab==="home"&&<div className="si">
          {profile.name&&<div style={{marginBottom:9}}><div style={{fontSize:18,letterSpacing:1}}>👋 {profile.name}</div><div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{now.toLocaleDateString(lang==="en"?"en-US":lang==="es"?"es-ES":"fr-FR",{weekday:"long",day:"numeric",month:"long"})}</div></div>}

          {/* Récupération rapide sur HOME */}
          {sessions.length>0&&(()=>{
            const last=sessions[sessions.length-1];
            const hoursAgo=Math.round((Date.now()-new Date(last.date).getTime())/3600000);
            const vol=last.totalKg||0,dur=last.durationMin||45;
            const intensity=vol>1500||dur>75?"high":vol>800||dur>50?"medium":"low";
            const recH={high:48,medium:36,low:24}[intensity];
            const pct=Math.min(100,Math.round((hoursAgo/recH)*100));
            const col=pct>=100?"#22C55E":pct>=60?"#F59E0B":"#EF4444";
            const msg=pct>=100?"Prêt à t'entraîner ! 💪":pct>=60?`Récup: ${pct}% (~${Math.max(0,recH-hoursAgo)}h)`:`Repos conseillé (~${Math.max(0,recH-hoursAgo)}h)`;
            return<div style={{background:T.card,border:`1px solid ${col}44`,borderRadius:10,padding:"7px 10px",marginBottom:9,display:"flex",alignItems:"center",gap:9}}>
              <div style={{width:36,height:36,borderRadius:"50%",border:`3px solid ${col}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <span style={{fontFamily:"Bebas Neue,sans-serif",fontSize:11,color:col}}>{pct}%</span>
              </div>
              <div style={{flex:1}}>
                <div style={{fontSize:10,color:col}}>{msg}</div>
                <div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>Dernière séance : {hoursAgo}h — {vol}kg</div>
              </div>
              <span style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif",cursor:"pointer"}} onClick={()=>setTab("stats")}>→ Stats</span>
            </div>;
          })()}

          {/* Imbalance alert */}
          {imbalanceData.alerts.some(a=>a.type==="danger")&&<div style={{background:"rgba(239,68,68,.08)",border:"1px solid rgba(239,68,68,.3)",borderRadius:11,padding:"9px 12px",marginBottom:9,cursor:"pointer"}} onClick={()=>{setTab("stats");setShowImbalances(true);const nm={...misc,imbalanceViewed:true};setMisc(nm);sSet("it10-misc",nm);}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:14}}>⚠️</span>
              <div style={{flex:1}}><div style={{fontSize:11,color:"#EF4444",letterSpacing:.5}}>DÉSÉQUILIBRE MUSCULAIRE</div><div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif",marginTop:1}}>Appuie pour voir les détails →</div></div>
            </div>
          </div>}

          {/* Plateau alert sur HOME */}
          {(()=>{
            if(Object.keys(pr).length<3)return null;
            const cutoff=new Date();cutoff.setDate(cutoff.getDate()-42);
            const nb=Object.entries(pr).filter(([,r])=>new Date(r.date)<cutoff).length;
            if(nb===0)return null;
            return<div style={{background:"rgba(245,158,11,.08)",border:"1px solid rgba(245,158,11,.3)",borderRadius:10,padding:"7px 10px",marginBottom:9,display:"flex",alignItems:"center",gap:8,cursor:"pointer"}} onClick={()=>setTab("stats")}>
              <span style={{fontSize:13}}>📉</span>
              <div style={{flex:1,fontFamily:"DM Sans,sans-serif",fontSize:9,color:"#F59E0B"}}>Plateau détecté sur {nb} exo{nb>1?"s":""} — varie ton programme !</div>
              <span style={{fontSize:8,color:T.muted}}>→ Stats</span>
            </div>;
          })()}
          {/* Week stats */}
          <div style={{background:`${accent}0e`,border:`1px solid ${accent}28`,borderRadius:12,padding:14,marginBottom:10}}>
            <div style={{fontSize:11,letterSpacing:1,marginBottom:7}}>{L.thisWeek}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:5}}>
              {[{l:"Séances",v:weekSess.length,c:accent,i:"🏋️"},{l:"Cardio",v:weekCardio.length,c:"#3B82F6",i:"🏃"},{l:"Kg soulevés",v:Math.round(weekKg),c:"#22C55E",i:"💪"},{l:"Kcal",v:Math.round(weekKcal).toLocaleString(),c:"#F59E0B",i:"🔥"}].map(s=><div key={s.l} style={{background:T.card,borderRadius:12,padding:"10px 4px",textAlign:"center",...cardExtra}}><div style={{fontSize:20,marginBottom:2}}>{s.i}</div><div style={{fontSize:20,color:s.c,lineHeight:1,fontFamily:"Bebas Neue,sans-serif"}}>{s.v}</div><div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif",marginTop:2}}>{s.l}</div></div>)}
            </div>
          </div>
          {/* Today's plan */}
          {todayPlan.length>0&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:12,marginBottom:9}}>
            <div style={{fontSize:11,letterSpacing:1,marginBottom:6,color:accent}}>🗓️ TODAY</div>
            {todayPlan.slice(0,4).map(id=>{const ex=allEx.find(e=>e.id===id);if(!ex)return null;const done=todayDone.has(id);return<div key={id} style={{display:"flex",alignItems:"center",gap:6,padding:"4px 0",borderBottom:`1px solid ${T.border}`}}><span style={{fontSize:11}}>{ex.icon}</span><div style={{flex:1,fontSize:9,opacity:done?.5:1,textDecoration:done?"line-through":"none"}}>{tn(ex.name,lang)}</div>{done&&<span style={{color:"#22C55E",fontSize:11}}>✓</span>}</div>;})}
            {todayPlan.length>4&&<div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif",marginTop:3,textAlign:"center"}}>+{todayPlan.length-4}...</div>}
            <button onClick={()=>setTab("gym")} style={{width:"100%",marginTop:7,background:accent,color:"#fff",border:"none",borderRadius:8,padding:"8px",fontFamily:"Bebas Neue,sans-serif",fontSize:12,cursor:"pointer",letterSpacing:.5}}>🏋️ {L.newSession}</button>
          </div>}
          {/* Badges */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:12,marginBottom:9}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><div style={{fontSize:11,letterSpacing:1}}>{L.badges}</div><div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{earnedBadges.length}/{BADGES_DEF.length}</div></div>
            <div style={{height:5,background:T.card2,borderRadius:3,overflow:"hidden",marginBottom:5}}><div style={{height:"100%",width:`${(earnedBadges.length/BADGES_DEF.length)*100}%`,background:accent,borderRadius:3,transition:"width .5s"}}/></div>
            <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>{earnedBadges.slice(0,12).map(b=><span key={b.id} style={{fontSize:15}}>{b.icon}</span>)}</div>
          </div>
          {/* Totals */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:9}}>
            {[{l:L.totalLifted,v:`${Math.round(totalKgAll).toLocaleString()} kg`,c:accent,sub:funCmp(Math.round(totalKgAll))},{l:L.kcalBurned,v:`${(totalKcalGym+totalKcalCardio).toLocaleString()}`,c:"#F59E0B",sub:`💪 ${Math.round(totalKcalGym)} + 🏃 ${Math.round(totalKcalCardio)}`}].map(s=><div key={s.l} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:10,padding:"10px 9px"}}><div style={{fontSize:7,color:T.muted,letterSpacing:1,fontFamily:"DM Sans,sans-serif",marginBottom:2}}>{s.l}</div><div style={{fontSize:15,color:s.c,lineHeight:1,marginBottom:2}}>{s.v}</div><div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{s.sub}</div></div>)}
          </div>
          {/* Quick actions */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:9}}>
            {[{l:`🏋️ ${L.newSession}`,action:()=>setTab("gym")},{l:`🏃 ${lang==="en"?"NEW CARDIO":lang==="es"?"NUEVO CARDIO":"NOUVEAU CARDIO"}`,action:()=>setTab("cardio")},{l:`⚡ ${L.hiit}`,action:()=>setShowHIIT(true)},{l:`⏱️ ${L.rest}`,action:()=>setShowRest(true)}].map((a,i)=><button key={i} onClick={a.action} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:9,padding:"12px",fontFamily:"Bebas Neue,sans-serif",fontSize:11,cursor:"pointer",color:T.text,letterSpacing:.5}}>{a.l}</button>)}
          </div>

          {/* Macros rapides */}
          {profile.weight&&profile.objective&&(()=>{
            const w=+profile.weight;
            const obj=profile.objective;
            const prots={mass:Math.round(w*2.2),strength:Math.round(w*2),cut:Math.round(w*2.4),recomp:Math.round(w*2.2),cardio:Math.round(w*1.6),wellness:Math.round(w*1.6)};
            const cals={mass:Math.round(w*35+300),strength:Math.round(w*33),cut:Math.round(w*30-300),recomp:Math.round(w*32),cardio:Math.round(w*34),wellness:Math.round(w*30)};
            const prot=prots[obj]||prots.mass;
            const cal=cals[obj]||cals.mass;
            const o=OBJECTIVES.find(x=>x.id===obj);
            return<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:12,marginBottom:9}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7}}>
                <div style={{fontSize:11,letterSpacing:1}}>🍽️ MACROS DU JOUR</div>
                <div style={{fontSize:9,color:o?.color||accent,fontFamily:"DM Sans,sans-serif"}}>{o?.icon} {tn(o?.label||{fr:""},lang)}</div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:5}}>
                {[{l:"CALORIES",v:cal,u:"kcal",c:"#F59E0B"},{l:"PROTÉINES",v:prot,u:"g",c:"#3B82F6"},{l:"GLUCIDES",v:Math.round(cal*.4/4),u:"g",c:"#22C55E"}].map(m=><div key={m.l} style={{background:T.card2,borderRadius:8,padding:"6px 4px",textAlign:"center"}}>
                  <div style={{fontSize:7,color:T.muted,letterSpacing:1,fontFamily:"DM Sans,sans-serif"}}>{m.l}</div>
                  <div style={{fontSize:15,color:m.c,fontFamily:"Bebas Neue,sans-serif",lineHeight:1}}>{m.v}</div>
                  <div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{m.u}</div>
                </div>)}
              </div>
              <div style={{fontFamily:"DM Sans,sans-serif",fontSize:8,color:T.muted,marginTop:6,lineHeight:1.4}}>Estimations basées sur ton poids ({w}kg) et ton objectif. Consulte un nutritionniste pour un suivi précis.</div>
            </div>;
          })()}

          {/* Dernières séances mini */}
          {sessions.length>0&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:12,marginBottom:9}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
              <div style={{fontSize:11,letterSpacing:1}}>📅 DERNIÈRES SÉANCES</div>
              <button onClick={()=>setTab("stats")} style={{background:"none",border:"none",color:T.muted,cursor:"pointer",fontFamily:"DM Sans,sans-serif",fontSize:9}}>Tout voir →</button>
            </div>
            {[...sessions].reverse().slice(0,3).map(s=>{
              const exNames=Object.keys(s.sets||{}).slice(0,3).map(id=>{const ex=allEx.find(e=>e.id===id);return ex?ex.icon:"";}).join(" ");
              return<div key={s.id} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:`1px solid ${T.border}`}}>
                <div style={{fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,flexShrink:0}}>{fmtD(s.date)}</div>
                <div style={{flex:1,fontFamily:"DM Sans,sans-serif",fontSize:10}}>{exNames}</div>
                <div style={{textAlign:"right",flexShrink:0}}>
                  <div style={{fontSize:11,color:accent,fontFamily:"Bebas Neue,sans-serif"}}>{s.totalKg}kg</div>
                  {s.kcalBurned>0&&<div style={{fontSize:7,color:"#F59E0B",fontFamily:"DM Sans,sans-serif"}}>🔥{s.kcalBurned}</div>}
                </div>
              </div>;
            })}
          </div>}
        </div>}

        {/* GYM */}
        {tab==="gym"&&<div className="si">
          {sessionKg>0&&<div style={{background:`${accent}0e`,border:`1px solid ${accent}28`,borderRadius:14,padding:12,marginBottom:8}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
              <div><div style={{fontSize:12,letterSpacing:1}}>⚡ SESSION</div><div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{funCmp(sessionKg)}</div></div>
              <div style={{textAlign:"right"}}><div style={{fontSize:22,color:accent,lineHeight:1}}>{sessionKg}kg</div><div style={{fontSize:8,color:"#F59E0B",fontFamily:"DM Sans,sans-serif"}}>🔥 ~{sessKcal} kcal</div></div>
            </div>
            <input placeholder="📝 Note..." value={sessNote} onChange={e=>setSessNote(e.target.value)} style={{...iStyle,marginBottom:6,fontSize:11,padding:"5px 9px"}}/>
            <div style={{display:"flex",gap:5}}>
              <button onClick={()=>setShowRest(true)} style={{flex:1,background:T.card2,color:T.text,border:`1px solid ${T.border}`,borderRadius:8,padding:"7px",fontFamily:"Bebas Neue,sans-serif",fontSize:11,cursor:"pointer"}}>{L.rest}</button>
              <button onClick={()=>setShowHIIT(true)} style={{flex:1,background:"rgba(239,68,68,.1)",color:"#EF4444",border:"1px solid rgba(239,68,68,.3)",borderRadius:8,padding:"7px",fontFamily:"Bebas Neue,sans-serif",fontSize:11,cursor:"pointer"}}>{L.hiit}</button>
              <button onClick={finishSession} style={{flex:2,background:accent,color:"#fff",border:"none",borderRadius:8,padding:"7px",fontFamily:"Bebas Neue,sans-serif",fontSize:11,cursor:"pointer",boxShadow:`0 3px 8px ${accent}44`}}>{L.endSession}</button>
            </div>
          </div>}

          <input value={searchQ} onChange={e=>setSearchQ(e.target.value)} placeholder={L.search} style={{...iStyle,marginBottom:7,fontSize:11}}/>
          <div style={{display:"flex",gap:5,marginBottom:7}}>
            {[{id:"upper",l:L.upper},{id:"lower",l:L.lower}].map(g=><button key={g.id} onClick={()=>{setGymSub(g.id);setSelEx(null);setGymGrp("all");setSearchQ("");}} style={{flex:1,padding:"7px",border:`2px solid ${gymSub===g.id?accent:T.border}`,borderRadius:9,background:gymSub===g.id?`${accent}18`:T.card,color:gymSub===g.id?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:12,letterSpacing:1}}>{g.l}</button>)}
          </div>
          <div style={{display:"flex",gap:3,marginBottom:7,overflowX:"auto",paddingBottom:2}}>
            {(gymSub==="upper"?uGroups:lGroups).map(g=><button key={g} onClick={()=>setGymGrp(g)} style={{padding:"4px 7px",border:`1px solid ${gymGrp===g?accent:T.border}`,borderRadius:11,background:gymGrp===g?`${accent}18`:T.card2,color:gymGrp===g?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:9,flexShrink:0,whiteSpace:"nowrap"}}>{g==="all"?L.all:g}</button>)}
          </div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{filteredEx.length} ex.</div>
            <div style={{display:"flex",gap:5}}>
              <button onClick={()=>setShowVoice(v=>!v)} style={{background:showVoice?`${accent}22`:T.card2,border:`1px solid ${showVoice?accent:T.border}`,borderRadius:7,padding:"3px 8px",cursor:"pointer",color:showVoice?accent:T.muted,fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{L.voice}</button>
              <button onClick={()=>setShowTemplates(t=>!t)} style={{background:showTemplates?`${accent}22`:T.card2,border:`1px solid ${showTemplates?accent:T.border}`,borderRadius:7,padding:"3px 8px",cursor:"pointer",color:showTemplates?accent:T.muted,fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{L.templates}</button>
            </div>
          </div>

          {showVoice&&<VoiceLogger T={T} accent={accent} lang={lang} onLog={({reps,weight})=>{if(selEx){const id=selEx;addSet(id);setCurSets(p=>{const sets=[...(p[id]||[])];const last=sets.length-1;if(last>=0){if(reps)sets[last]={...sets[last],reps:String(reps)};if(weight)sets[last]={...sets[last],weight:String(weight)};}return{...p,[id]:sets};});const nm={...misc,voiceUsed:true};setMisc(nm);sSet("it10-misc",nm);}}}/>}

          {showTemplates&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:9,marginBottom:8}}>
            <div style={{fontSize:10,letterSpacing:1,marginBottom:6}}>{L.templates}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}>
              {TEMPLATES.map(t=><button key={t.id} onClick={()=>loadTemplate(t)} style={{background:T.card2,border:`1px solid ${t.color}44`,borderRadius:8,padding:"8px 6px",cursor:"pointer",textAlign:"left"}}>
                <div style={{fontSize:14,marginBottom:1}}>{t.icon}</div>
                <div style={{fontSize:10,fontFamily:"Bebas Neue,sans-serif",color:T.text}}>{tn(t.name,lang)}</div>
                <div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{tn(t.desc,lang)}</div>
              </button>)}
            </div>
          </div>}

          {/* EXERCICES PERSONNALISÉS */}
          <div style={{marginBottom:7}}>
            {!showCustomExForm
              ?<button onClick={()=>setShowCustomExForm(true)} style={{width:"100%",background:"none",border:`1px dashed ${accent}55`,borderRadius:9,padding:"7px",fontFamily:"Bebas Neue,sans-serif",fontSize:10,cursor:"pointer",color:accent}}>＋ CRÉER UN EXERCICE PERSO</button>
              :<div style={{background:T.card,border:`1px solid ${accent}44`,borderRadius:10,padding:10,marginBottom:5}}>
                <div style={{fontSize:11,letterSpacing:1,color:accent,marginBottom:8}}>✏️ NOUVEL EXERCICE</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:6}}>
                  {[{k:"name",l:"NOM",ph:"Mon exercice"},{k:"muscle",l:"MUSCLE",ph:"Biceps..."}].map(f=><div key={f.k}><div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:2}}>{f.l}</div><input value={customExForm[f.k]} onChange={e=>setCustomExForm(x=>({...x,[f.k]:e.target.value}))} placeholder={f.ph} style={{...iStyle,fontSize:12,padding:"6px 7px"}}/></div>)}
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:7}}>
                  <div><div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:2}}>GROUPE</div>
                    <select value={customExForm.grp} onChange={e=>setCustomExForm(x=>({...x,grp:e.target.value}))} style={{...iStyle,fontSize:11,padding:"6px 7px"}}>
                      {["Perso","Pectoraux","Épaules","Dos","Biceps","Triceps","Avant-bras","Quadriceps","Ischio","Fessiers","Mollets"].map(g=><option key={g}>{g}</option>)}
                    </select>
                  </div>
                  <div><div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:2}}>ICÔNE</div>
                    <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>{["⭐","💪","🔥","⚡","🎯","🏋️","🔱","💎","🦾","🔵"].map(ic=><button key={ic} onClick={()=>setCustomExForm(x=>({...x,icon:ic}))} style={{width:26,height:26,border:`2px solid ${customExForm.icon===ic?accent:T.border}`,borderRadius:5,background:customExForm.icon===ic?`${accent}22`:"transparent",cursor:"pointer",fontSize:13}}>{ic}</button>)}</div>
                  </div>
                </div>
                <div style={{display:"flex",gap:5,marginBottom:7}}>
                  {[{k:"push",l:"PUSH"},{k:"pull",l:"PULL"}].map(f=><button key={f.k} onClick={()=>setCustomExForm(x=>({...x,[f.k]:!x[f.k]}))} style={{flex:1,padding:"5px",border:`2px solid ${customExForm[f.k]?accent:T.border}`,borderRadius:7,background:customExForm[f.k]?`${accent}22`:"transparent",cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:10,color:customExForm[f.k]?accent:T.muted}}>{f.l} {customExForm[f.k]?"✓":""}</button>)}
                </div>
                <div style={{display:"flex",gap:5}}>
                  <button onClick={()=>{if(!customExForm.name.trim())return;const ex={id:`custom_${Date.now()}`,name:{fr:customExForm.name,en:customExForm.name,es:customExForm.name},muscle:customExForm.muscle||"Perso",icon:customExForm.icon,grp:customExForm.grp,push:customExForm.push,pull:customExForm.pull,r:{},custom:true};const nc=[...customExos,ex];setCustomExos(nc);sSet("it10-customex",nc);setShowCustomExForm(false);setCustomExForm({name:"",muscle:"",grp:"Perso",icon:"⭐",push:false,pull:false});}} style={{flex:1,background:accent,color:"#fff",border:"none",borderRadius:8,padding:"8px",fontFamily:"Bebas Neue,sans-serif",fontSize:12,cursor:"pointer"}}>✓ CRÉER</button>
                  <button onClick={()=>setShowCustomExForm(false)} style={{background:"none",border:`1px solid ${T.border}`,color:T.muted,borderRadius:8,padding:"8px 11px",cursor:"pointer",fontSize:12}}>✕</button>
                </div>
              </div>
            }
          </div>

          {filteredEx.map(ex=>{
            const sets=curSets[ex.id]||[],open=selEx===ex.id;
            const maxW=sets.length?Math.max(0,...sets.map(s=>+(s.weight)||0)):0;
            const isNewPR=pr[ex.id]&&maxW>0&&maxW>pr[ex.id].weight;
            const goal=goals[ex.id],vol=calcVol(sets);
            const inPlan=todayPlan.includes(ex.id),donePlan=todayDone.has(ex.id);
            const isFav=favorites.has(ex.id),isSS=supersets[ex.id];
            const suggestion=getProgressionSuggestion(ex.id,sessions);
            return<div key={ex.id} style={{background:T.card,border:`1.5px solid ${isNewPR?"rgba(245,158,11,.6)":isSS?"rgba(59,130,246,.5)":inPlan&&!donePlan?`${accent}55`:T.border}`,borderRadius:14,marginBottom:8,overflow:"hidden",...cardExtra}}>
              <div style={{padding:"11px 12px",display:"flex",alignItems:"center",justifyContent:"space-between",minHeight:54}} onClick={()=>setSelEx(open?null:ex.id)}>
                <div style={{display:"flex",alignItems:"center",gap:10,flex:1,cursor:"pointer"}}>
                  <div style={{width:42,height:42,borderRadius:11,background:T.card2,display:"flex",alignItems:"center",justifyContent:"center",fontSize:19,flexShrink:0}}>{ex.icon}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:5,flexWrap:"wrap",marginBottom:2}}>
                      <span style={{fontSize:13,fontWeight:500,fontFamily:"DM Sans,sans-serif",color:T.text}}>{tn(ex.name,lang)}</span>
                      {ex.custom&&<span style={{background:`${accent}22`,color:accent,fontSize:8,padding:"2px 5px",borderRadius:5,fontFamily:"DM Sans,sans-serif",fontWeight:600}}>PERSO</span>}
                      {isNewPR&&<span className="pr-pop" style={{background:"#F59E0B",color:"#fff",fontSize:8,padding:"2px 5px",borderRadius:5,fontFamily:"DM Sans,sans-serif",fontWeight:700}}>🏆 PR!</span>}
                      {isSS&&<span style={{background:"rgba(59,130,246,.2)",color:"#3B82F6",fontSize:8,padding:"2px 5px",borderRadius:5,fontFamily:"DM Sans,sans-serif",fontWeight:600}}>🔗</span>}
                      {donePlan&&<span style={{color:"#22C55E",fontSize:13}}>✓</span>}
                    </div>
                    <div style={{fontSize:11,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{ex.muscle}{pr[ex.id]?` · PR: ${pr[ex.id].weight}kg`:""}</div>
                    {suggestion&&!open&&<div style={{fontSize:10,color:"#22C55E",fontFamily:"DM Sans,sans-serif",marginTop:2}}>💡 Essaie {suggestion.suggested}kg</div>}
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
                  {sets.length>0&&<div style={{background:`${accent}22`,color:accent,fontSize:10,fontFamily:"DM Sans,sans-serif",fontWeight:700,padding:"4px 8px",borderRadius:10}}>{sets.filter(s=>s.done).length}/{sets.length}</div>}
                  <button onClick={e=>{e.stopPropagation();toggleFav(ex.id);}} style={{width:32,height:32,background:"none",border:"none",cursor:"pointer",fontSize:16,opacity:isFav?1:.2}}>{isFav?"⭐":"☆"}</button>
                  <span style={{color:T.muted,fontSize:14}}>{open?"▲":"▼"}</span>
                </div>
              </div>
              {open&&<div style={{padding:"0 12px 12px",borderTop:`1px solid ${T.border}`}}><div style={{paddingTop:10}}>
                {suggestion&&<div style={{background:"rgba(34,197,94,.08)",border:"1px solid rgba(34,197,94,.2)",borderRadius:8,padding:"7px 10px",marginBottom:7,fontFamily:"DM Sans,sans-serif",fontSize:11,color:"#22C55E"}}>
                  📈 {L.suggestion}: <b>{suggestion.suggested}kg × {suggestion.reps} reps</b> {L.suggestNext}
                </div>}

                {/* 1RM + Historique rapide */}
                {(()=>{
                  const exSessions=sessions.filter(s=>(s.sets?.[ex.id]||[]).length>0).slice(-5);
                  const bestSet=exSessions.flatMap(s=>s.sets[ex.id]||[]).reduce((best,s)=>{const w=+(s.weight||0),r=+(s.reps||0);const orm=w*(1+r/30);return orm>(best.orm||0)?{w,r,orm}:best;},{});
                  const orm=bestSet.orm?Math.round(bestSet.orm*10)/10:null;
                  return<>
                    {orm&&<div style={{display:"flex",gap:5,marginBottom:7}}>
                      <div style={{flex:1,background:T.card2,borderRadius:7,padding:"5px 8px",textAlign:"center"}}>
                        <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",letterSpacing:1}}>1RM ESTIMÉ</div>
                        <div style={{fontSize:16,color:"#F59E0B",fontFamily:"Bebas Neue,sans-serif"}}>{orm}kg</div>
                      </div>
                      <div style={{flex:1,background:T.card2,borderRadius:7,padding:"5px 8px",textAlign:"center"}}>
                        <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",letterSpacing:1}}>60%</div>
                        <div style={{fontSize:16,color:T.text,fontFamily:"Bebas Neue,sans-serif"}}>{Math.round(orm*.6)}kg</div>
                      </div>
                      <div style={{flex:1,background:T.card2,borderRadius:7,padding:"5px 8px",textAlign:"center"}}>
                        <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",letterSpacing:1}}>75%</div>
                        <div style={{fontSize:16,color:T.text,fontFamily:"Bebas Neue,sans-serif"}}>{Math.round(orm*.75)}kg</div>
                      </div>
                      <div style={{flex:1,background:T.card2,borderRadius:7,padding:"5px 8px",textAlign:"center"}}>
                        <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",letterSpacing:1}}>90%</div>
                        <div style={{fontSize:16,color:T.text,fontFamily:"Bebas Neue,sans-serif"}}>{Math.round(orm*.9)}kg</div>
                      </div>
                    </div>}
                    {exSessions.length>0&&<div style={{marginBottom:7}}>
                      <div style={{fontSize:8,color:T.muted,letterSpacing:1,fontFamily:"DM Sans,sans-serif",marginBottom:4}}>📋 HISTORIQUE</div>
                      {exSessions.reverse().map((s,i)=>{const mx=Math.max(0,...(s.sets[ex.id]||[]).map(x=>+(x.weight)||0));const reps=Math.round((s.sets[ex.id]||[]).reduce((a,x)=>a+(+(x.reps)||0),0)/(s.sets[ex.id]||[]).length||0);return<div key={i} style={{display:"flex",justifyContent:"space-between",padding:"3px 0",borderBottom:`1px solid ${T.border}`}}>
                        <span style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{fmtD(s.date)}</span>
                        <span style={{fontSize:9,color:T.text,fontFamily:"Bebas Neue,sans-serif"}}>{mx}kg × {reps}r</span>
                      </div>;})}
                    </div>}
                  </>;
                })()}

                {/* Repos personnalisé */}
                <div style={{marginBottom:7}}>
                  <div style={{fontSize:8,color:T.muted,letterSpacing:1,fontFamily:"DM Sans,sans-serif",marginBottom:4}}>⏱️ REPOS PERSO</div>
                  <div style={{display:"flex",gap:3}}>
                    {[30,60,90,120,180].map(s=><button key={s} onClick={()=>{const nr={...exRestTimes,[ex.id]:s};setExRestTimes(nr);sSet("it10-exrest",nr);}} style={{flex:1,padding:"4px 0",border:`2px solid ${(exRestTimes[ex.id]||90)===s?accent:T.border}`,borderRadius:6,background:(exRestTimes[ex.id]||90)===s?`${accent}22`:T.card2,color:(exRestTimes[ex.id]||90)===s?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{s<60?`${s}s`:`${s/60}m`}</button>)}
                  </div>
                </div>
                <GoalEditor exId={ex.id} current={goal} T={T} accent={accent} onSave={saveGoal}/>
                {/* SUPERSET - vrai lien bidirectionnel */}
                {supersets[ex.id]
                  ?<div style={{background:"rgba(59,130,246,.1)",border:"1px solid rgba(59,130,246,.3)",borderRadius:7,padding:"6px 9px",marginBottom:7,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:"#3B82F6"}}>🔗 SS avec <b>{tn(allEx.find(e=>e.id===supersets[ex.id])?.name||{fr:supersets[ex.id]},lang)}</b></span>
                    <button onClick={()=>{const partner=supersets[ex.id];const ns={...supersets};delete ns[ex.id];if(partner)delete ns[partner];setSupersets(ns);sSet("it10-supersets",ns);setSSPicker(null);}} style={{background:"none",border:"none",color:"#EF4444",cursor:"pointer",fontSize:10,fontFamily:"Bebas Neue,sans-serif"}}>✕ DÉLIER</button>
                  </div>
                  :<div style={{marginBottom:7}}>
                    {ssPicker===ex.id
                      ?<div style={{background:T.card2,borderRadius:7,padding:"7px 9px"}}>
                        <div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:5}}>🔗 Choisir le partenaire SS :</div>
                        <div style={{display:"flex",flexWrap:"wrap",gap:3,marginBottom:5}}>
                          {Object.keys(curSets).filter(id=>id!==ex.id&&!supersets[id]).map(id=>{const px=allEx.find(e=>e.id===id);return px?<button key={id} onClick={()=>{const ns={...supersets,[ex.id]:id,[id]:ex.id};setSupersets(ns);sSet("it10-supersets",ns);setSSPicker(null);}} style={{padding:"3px 7px",border:"1px solid rgba(59,130,246,.4)",borderRadius:6,background:"rgba(59,130,246,.08)",color:"#3B82F6",cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{px.icon} {tn(px.name,lang)}</button>:null;})}
                          {Object.keys(curSets).filter(id=>id!==ex.id&&!supersets[id]).length===0&&<div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>Ajoute d'abord des séries à un autre exo.</div>}
                        </div>
                        <button onClick={()=>setSSPicker(null)} style={{background:"none",border:`1px solid ${T.border}`,borderRadius:6,padding:"3px 8px",cursor:"pointer",color:T.muted,fontFamily:"Bebas Neue,sans-serif",fontSize:8}}>ANNULER</button>
                      </div>
                      :<button onClick={()=>setSSPicker(ex.id)} style={{width:"100%",background:"none",border:`1px dashed rgba(59,130,246,.4)`,borderRadius:7,padding:"5px",fontFamily:"Bebas Neue,sans-serif",fontSize:9,cursor:"pointer",color:"#3B82F6"}}>🔗 LIER EN SUPERSET</button>
                    }
                  </div>
                }
                {sets.length>0&&<div style={{marginBottom:8}}>
                  {sets.map((s,i)=>{const hg=goal&&+(s.weight||0)>=goal.weight&&+(s.reps||0)>=goal.reps;return<div key={i} style={{marginBottom:7,padding:"8px 10px",background:s.done?`${accent}08`:T.card2,borderRadius:12,border:`1px solid ${s.done?accent+"30":T.border}`}}>
                    <div style={{display:"grid",gridTemplateColumns:"38px 1fr 1fr 32px",gap:6,alignItems:"center"}}>
                      <button onClick={()=>{updSet(ex.id,i,"done",!s.done);if(!s.done)playClick();}} style={{width:38,height:38,borderRadius:"50%",border:`2px solid ${s.done?accent:T.border}`,background:s.done?accent:"transparent",cursor:"pointer",color:"#fff",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .15s"}}>{s.done?"✓":i+1}</button>
                      <div>
                        <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:2,letterSpacing:.5}}>REPS {hg&&"🎯"}</div>
                        <input type="number" value={s.reps||""} placeholder="0" onChange={e=>updSet(ex.id,i,"reps",e.target.value)} style={{background:"transparent",border:"none",color:T.text,fontFamily:"Bebas Neue,sans-serif",fontSize:22,width:"100%",outline:"none",padding:0}}/>
                      </div>
                      <div>
                        <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:2,letterSpacing:.5}}>KG</div>
                        <input type="number" value={s.weight||""} placeholder="0" onChange={e=>updSet(ex.id,i,"weight",e.target.value)} style={{background:"transparent",border:"none",color:accent,fontFamily:"Bebas Neue,sans-serif",fontSize:22,width:"100%",outline:"none",padding:0}}/>
                      </div>
                      <button onClick={()=>delSet(ex.id,i)} style={{width:28,height:28,background:"none",border:`1px solid ${T.border}`,borderRadius:8,color:T.muted,cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>✕</button>
                    </div>
                    {s.note!==undefined&&<input placeholder="Note..." value={s.note||""} onChange={e=>updSet(ex.id,i,"note",e.target.value)} style={{background:"transparent",border:"none",borderTop:`1px solid ${T.border}`,color:T.muted,fontFamily:"DM Sans,sans-serif",fontSize:10,width:"100%",outline:"none",padding:"5px 0 0",marginTop:5}}/>}
                  </div>;})}
                  {vol>0&&<div style={{textAlign:"right",fontSize:10,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:4}}>Volume : <b style={{color:accent}}>{vol}kg</b></div>}
                </div>}
                <div style={{display:"flex",gap:8}}>
                  <button onClick={()=>{addSet(ex.id);const nm={...misc,progressionViewed:true};setMisc(nm);sSet("it10-misc",nm);}} style={{flex:1,background:accent,color:"#fff",border:"none",borderRadius:12,padding:"13px",fontFamily:"Bebas Neue,sans-serif",fontSize:15,cursor:"pointer",letterSpacing:1,boxShadow:`0 3px 10px ${accent}33`}}>{L.addSet}</button>
                  <button onClick={()=>{const rt=exRestTimes[ex.id]||90;localStorage.setItem("it10-timer",JSON.stringify({startTime:Date.now(),duration:rt}));setShowRest(true);}} style={{width:52,background:T.card2,border:`1.5px solid ${T.border}`,borderRadius:12,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:1}}>
                    <span style={{fontSize:16}}>⏱️</span>
                    <span style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif",fontWeight:500}}>{(exRestTimes[ex.id]||90)<60?`${exRestTimes[ex.id]||90}s`:`${(exRestTimes[ex.id]||90)/60}m`}</span>
                  </button>
                </div>
              </div></div>}
            </div>;
          })}
        </div>}

        {/* CARDIO */}
        {tab==="cardio"&&<div className="si">
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:10,marginBottom:9}}>
            <div style={{fontSize:14,letterSpacing:2,marginBottom:8}}>{lang==="en"?"🏃 NEW ACTIVITY":lang==="es"?"🏃 NUEVA ACTIVIDAD":"🏃 NOUVELLE ACTIVITÉ"}</div>
            <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:8}}>
              {CARDIO_TYPES.map(ct=><button key={ct.id} onClick={()=>{setCardioType(ct.id);setCardioForm({dist:"",floors:"",elev:"",min:"",sec:"",incline:"",note:"",rounds:"",jumps:""});}} style={{padding:"4px 7px",border:`2px solid ${cardioType===ct.id?ct.color:T.border}`,borderRadius:14,background:cardioType===ct.id?`${ct.color}18`:T.card2,color:cardioType===ct.id?ct.color:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:9,display:"flex",alignItems:"center",gap:2}}>{ct.icon} {tn(ct.name,lang)}</button>)}
            </div>
            {cardioType==="swim"&&<div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:7}}>{SWIM_STYLES.map(s=><button key={s.id} onClick={()=>setSwimStyle(s.id)} style={{padding:"4px 8px",border:`1px solid ${swimStyle===s.id?"#06B6D4":T.border}`,borderRadius:12,background:swimStyle===s.id?"rgba(6,182,212,.12)":T.card2,color:swimStyle===s.id?"#06B6D4":T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:10}}>{s.icon} {s.name}</button>)}</div>}
            <CardioFields form={cardioForm} setForm={setCardioForm} iStyle={iStyle} ct={CARDIO_TYPES.find(c=>c.id===cardioType)||CARDIO_TYPES[0]}/>
            {(()=>{const ct=CARDIO_TYPES.find(c=>c.id===cardioType)||CARDIO_TYPES[0];const kcalEst=calcKcalCardio(ct,cardioForm,+profile.weight||75);const dist=+(cardioForm.dist||0);const secT=(+cardioForm.min||0)*60+(+cardioForm.sec||0);const paceVal=pace(ct.unit==="km"?dist:dist/1000,secT);if(!kcalEst&&!paceVal)return null;return<div style={{background:T.card2,borderRadius:7,padding:"5px 8px",marginBottom:6,display:"flex",gap:8,flexWrap:"wrap"}}>{kcalEst>0&&<span style={{fontFamily:"DM Sans,sans-serif",fontSize:10}}>🔥 <b style={{color:"#F59E0B"}}>{kcalEst} kcal</b></span>}{paceVal&&["run","bike","walk"].includes(ct.id)&&<span style={{fontFamily:"DM Sans,sans-serif",fontSize:10}}>⏱️ <b style={{color:ct.color}}>{paceVal}/km</b></span>}</div>;})()}
            <input placeholder="📝 Notes..." value={cardioForm.note} onChange={e=>setCardioForm(f=>({...f,note:e.target.value}))} style={{...iStyle,marginBottom:6,fontSize:10}}/>
            <button onClick={logCardio} style={{width:"100%",background:CARDIO_TYPES.find(c=>c.id===cardioType)?.color||accent,color:"#fff",border:"none",borderRadius:9,padding:"12px",fontFamily:"Bebas Neue,sans-serif",fontSize:15,cursor:"pointer",letterSpacing:1}}>💾 {lang==="en"?"SAVE":lang==="es"?"GUARDAR":"ENREGISTRER"}</button>
          </div>
          {[...cardioLog].reverse().slice(0,20).map(c=>{
            const ct=CARDIO_TYPES.find(t=>t.id===c.type)||CARDIO_TYPES[0];
            const secT=(+c.min||0)*60+(+c.sec||0),mainV=+(c.dist||c.floors||c.elev||c.rounds||c.jumps||0);
            return<div key={c.id} style={{background:T.card,border:`1px solid ${T.border}`,borderLeft:`3px solid ${ct.color}`,borderRadius:9,padding:"8px",marginBottom:4}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:3}}><span style={{fontSize:11}}>{ct.icon} {tn(ct.name,lang)}</span><div style={{display:"flex",gap:5,alignItems:"center"}}><span style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{fmtD(c.date)}</span><button onClick={()=>deleteCardio(c.id)} style={{background:"none",border:"1px solid rgba(239,68,68,.3)",borderRadius:4,padding:"1px 5px",cursor:"pointer",color:"#EF4444",fontSize:8}}>🗑️</button></div></div>
              <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>{mainV>0&&<span style={{background:T.card2,color:ct.color,fontSize:9,padding:"1px 5px",borderRadius:4,fontFamily:"DM Sans,sans-serif",fontWeight:600}}>{mainV} {ct.unit}</span>}{secT>0&&<span style={{background:T.card2,color:T.muted,fontSize:9,padding:"1px 5px",borderRadius:4,fontFamily:"DM Sans,sans-serif"}}>⏱️ {fmt(secT)}</span>}{c.kcal>0&&<span style={{background:T.card2,color:"#F59E0B",fontSize:9,padding:"1px 5px",borderRadius:4,fontFamily:"DM Sans,sans-serif",fontWeight:600}}>🔥 {c.kcal} kcal</span>}</div>
            </div>;
          })}
        </div>}

        {/* STATS */}
        {tab==="stats"&&<div className="si">

          {/* SCORE DE FORME */}
          {(()=>{
            const weekAgo=new Date();weekAgo.setDate(weekAgo.getDate()-7);
            const wSess=sessions.filter(s=>new Date(s.date)>weekAgo).length;
            const wCard=cardioLog.filter(c=>new Date(c.date)>weekAgo).length;
            const last=sessions[sessions.length-1];
            const hoursAgo=last?Math.round((Date.now()-new Date(last.date).getTime())/3600000):999;
            const recup=last?(()=>{const vol=last.totalKg||0,dur=last.durationMin||45;const intensity=vol>1500||dur>75?"high":vol>800||dur>50?"medium":"low";const recH={high:48,medium:36,low:24}[intensity];return Math.min(100,Math.round((hoursAgo/recH)*100));})():100;
            const regScore=Math.min(100,wSess*20+wCard*10);
            const score=Math.round((recup*.6+regScore*.4));
            const col=score>=80?"#22C55E":score>=50?"#F59E0B":"#EF4444";
            const emoji=score>=80?"🔥":score>=50?"💪":"😴";
            const label=score>=80?"Forme excellente !":score>=50?"Bonne forme":score>=20?"Récupération en cours":"Repos conseillé";
            return<div style={{background:T.card,border:`1px solid ${col}44`,borderRadius:11,padding:14,marginBottom:10,display:"flex",alignItems:"center",gap:12}}>
              <div style={{textAlign:"center",flexShrink:0}}>
                <div style={{fontSize:28,lineHeight:1}}>{emoji}</div>
                <div style={{fontSize:20,fontFamily:"Bebas Neue,sans-serif",color:col,lineHeight:1}}>{score}</div>
                <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>/100</div>
              </div>
              <div style={{flex:1}}>
                <div style={{fontSize:12,letterSpacing:1,color:col,marginBottom:3}}>💤 SCORE DE FORME</div>
                <div style={{fontSize:10,fontFamily:"DM Sans,sans-serif",color:T.text,marginBottom:5}}>{label}</div>
                <div style={{height:4,background:T.card2,borderRadius:3,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${score}%`,background:col,borderRadius:3}}/>
                </div>
                <div style={{display:"flex",gap:8,marginTop:4,fontFamily:"DM Sans,sans-serif",fontSize:8,color:T.muted}}>
                  <span>Récup: {recup}%</span><span>Régularité: {wSess}/sem</span>
                </div>
              </div>
            </div>;
          })()}

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:5,marginBottom:8}}>
            {[{l:"Séances",v:sessions.length,c:accent,sub:"total"},{l:"Ce mois",v:Math.round(monthKg)+"kg",c:"#3B82F6",sub:"soulevés"},{l:"All time",v:Math.round(totalKgAll).toLocaleString(),c:"#22C55E",sub:"kg total"}].map(s=><div key={s.l} style={{background:T.card,border:`1.5px solid ${T.border}`,borderTop:`3px solid ${s.c}`,borderRadius:12,padding:"10px 4px",textAlign:"center",...cardExtra}}><div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:3}}>{s.l}</div><div style={{fontSize:20,color:s.c,lineHeight:1,fontFamily:"Bebas Neue,sans-serif"}}>{s.v}</div><div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif",marginTop:2}}>{s.sub}</div></div>)}
          </div>

          {/* CALENDRIER CLIQUABLE */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:"10px 12px",marginBottom:10}}>
            {(()=>{
              const yr=calMonth.getFullYear(),mo=calMonth.getMonth();
              const offset=((new Date(yr,mo,1).getDay()+6)%7);
              const daysInMonth=new Date(yr,mo+1,0).getDate();
              const sessDays=new Map();
              sessions.filter(s2=>{const d=new Date(s2.date);return d.getFullYear()===yr&&d.getMonth()===mo;}).forEach(s2=>sessDays.set(new Date(s2.date).getDate(),s2));
              const carDaysSet=new Set(cardioLog.filter(c2=>{const d=new Date(c2.date);return d.getFullYear()===yr&&d.getMonth()===mo;}).map(c2=>new Date(c2.date).getDate()));
              const tod=new Date();
              const selKey=calDay?`${calDay.year}-${calDay.month}-${calDay.day}`:null;
              return<>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                  <button onClick={()=>{setCalMonth(new Date(yr,mo-1,1));setCalDay(null);}} style={{width:32,height:32,background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,cursor:"pointer",color:T.muted,fontSize:15,display:"flex",alignItems:"center",justifyContent:"center"}}>‹</button>
                  <div style={{fontFamily:"DM Sans,sans-serif",fontSize:12,fontWeight:600,color:T.text}}>📅 {calMonth.toLocaleDateString("fr-FR",{month:"long",year:"numeric"}).toUpperCase()}</div>
                  <button onClick={()=>{setCalMonth(new Date(yr,mo+1,1));setCalDay(null);}} style={{width:32,height:32,background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,cursor:"pointer",color:T.muted,fontSize:15,display:"flex",alignItems:"center",justifyContent:"center"}}>›</button>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:3}}>
                  {["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"].map((d,i)=><div key={i} style={{textAlign:"center",fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif",fontWeight:500,paddingBottom:2}}>{d}</div>)}
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:8}}>
                  {Array(offset).fill(null).map((_,i)=><div key={"e"+i}/>)}
                  {Array(daysInMonth).fill(null).map((_,i)=>{
                    const day=i+1;
                    const isToday=tod.getFullYear()===yr&&tod.getMonth()===mo&&tod.getDate()===day;
                    const dayKey=`${yr}-${mo}-${day}`;
                    const isSelected=selKey===dayKey;
                    const hasSess=sessDays.has(day),hasCar=carDaysSet.has(day);
                    const sess=sessDays.get(day);
                    return<div key={day} onClick={()=>setCalDay(isSelected?null:{year:yr,month:mo,day})} style={{height:28,borderRadius:7,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:"pointer",background:isSelected?accent:isToday?`${accent}33`:hasSess&&hasCar?"rgba(139,92,246,.25)":hasSess?`${accent}22`:hasCar?"rgba(59,130,246,.18)":"transparent",border:`1.5px solid ${isSelected?accent:isToday?accent:"transparent"}`,transition:"all .1s",position:"relative"}}>
                      <span style={{fontSize:9,fontFamily:"DM Sans,sans-serif",color:isSelected?"#fff":isToday?accent:hasSess||hasCar?T.text:T.muted,fontWeight:isSelected||isToday?700:400}}>{day}</span>
                      {hasSess&&!isSelected&&<div style={{width:4,height:4,borderRadius:"50%",background:accent,position:"absolute",bottom:2}}/>}
                      {hasCar&&!isSelected&&!hasSess&&<div style={{width:4,height:4,borderRadius:"50%",background:"#3B82F6",position:"absolute",bottom:2}}/>}
                      {(sess?.photoId||sess?.photo)&&!isSelected&&<div style={{position:"absolute",top:1,right:1,width:5,height:5,borderRadius:"50%",background:"#EC4899"}}/>}
                    </div>;
                  })}
                </div>
                {/* Légende */}
                <div style={{display:"flex",gap:10,fontFamily:"DM Sans,sans-serif",fontSize:8,color:T.muted,marginBottom:calDay?8:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:3}}><div style={{width:7,height:7,borderRadius:2,background:`${accent}55`}}/>Muscu ({sessDays.size})</div>
                  <div style={{display:"flex",alignItems:"center",gap:3}}><div style={{width:7,height:7,borderRadius:2,background:"rgba(59,130,246,.5)"}}/>Cardio ({carDaysSet.size})</div>
                  <div style={{display:"flex",alignItems:"center",gap:3}}><div style={{width:5,height:5,borderRadius:"50%",background:"#EC4899"}}/>📸 Photo</div>
                </div>
                {/* DÉTAIL DU JOUR SÉLECTIONNÉ */}
                {calDay&&(()=>{
                  const dayDate=new Date(calDay.year,calDay.month,calDay.day);
                  const dayStr=dayDate.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
                  const daySessions=sessions.filter(s=>{const d=new Date(s.date);return d.getFullYear()===calDay.year&&d.getMonth()===calDay.month&&d.getDate()===calDay.day;});
                  const dayCardio=cardioLog.filter(c=>{const d=new Date(c.date);return d.getFullYear()===calDay.year&&d.getMonth()===calDay.month&&d.getDate()===calDay.day;});
                  return<div style={{background:T.card2,borderRadius:10,padding:"10px 12px"}}>
                    <div style={{fontFamily:"DM Sans,sans-serif",fontSize:11,fontWeight:600,color:T.text,marginBottom:8,textTransform:"capitalize"}}>{dayStr}</div>
                    {daySessions.length===0&&dayCardio.length===0&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,textAlign:"center",padding:"8px 0"}}>Aucune séance ce jour-là.</div>}
                    {daySessions.map((s,i)=><div key={i} style={{marginBottom:8}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                        <div style={{display:"flex",alignItems:"center",gap:6}}>
                          <span style={{fontSize:13}}>🏋️</span>
                          <div>
                            <div style={{fontFamily:"Bebas Neue,sans-serif",fontSize:14,color:accent}}>{s.totalKg}kg soulevés</div>
                            <div style={{fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted}}>{s.durationMin||0}min · 🔥 {s.kcalBurned||0} kcal</div>
                          </div>
                        </div>
                      </div>
                      {/* Exercices de la séance */}
                      {Object.entries(s.sets||{}).length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:5}}>
                        {Object.entries(s.sets).map(([exId,sets2])=>{
                          const ex=allEx.find(e=>e.id===exId);
                          const mx=Math.max(0,...(sets2||[]).map(x=>+(x.weight)||0));
                          return ex?<div key={exId} style={{background:T.card,borderRadius:7,padding:"3px 8px",fontFamily:"DM Sans,sans-serif",fontSize:9}}>
                            {ex.icon} {tn(ex.name,lang)} <span style={{color:accent,fontWeight:600}}>{mx}kg</span>
                          </div>:null;
                        })}
                      </div>}
                      {s.note&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,fontStyle:"italic",marginBottom:5}}>💬 {s.note}</div>}
                      {/* Photo si disponible */}
                      {(s.photoId||s.photo)&&(()=>{const ph=s.photoId?photoGet(s.photoId):s.photo;return ph?<div style={{borderRadius:10,overflow:"hidden",maxHeight:180,marginTop:6}}>
                        <img src={ph} style={{width:"100%",objectFit:"cover",borderRadius:10}} alt="post-séance"/>
                        {s.photoAnalysis&&<div style={{background:"rgba(0,0,0,.7)",padding:"8px 10px",fontFamily:"DM Sans,sans-serif",fontSize:10,color:"#fff",lineHeight:1.5}}>{s.photoAnalysis}</div>}
                      </div>:null;})()}
                    </div>)}
                    {dayCardio.map((c,i)=>{
                      const ct=CARDIO_TYPES.find(t=>t.id===c.type)||CARDIO_TYPES[0];
                      const mainV=+(c.dist||c.floors||c.elev||c.rounds||c.jumps||0);
                      return<div key={i} style={{display:"flex",alignItems:"center",gap:8,background:T.card,borderRadius:8,padding:"7px 10px"}}>
                        <span style={{fontSize:16}}>{ct.icon}</span>
                        <div><div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.text}}>{tn(ct.name,lang)}</div>
                        <div style={{fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted}}>{mainV>0?`${mainV} ${ct.unit} · `:""}{c.kcal>0?`🔥${c.kcal} kcal`:""}</div></div>
                      </div>;
                    })}
                  </div>;
                })()}
              </>;
            })()}
          </div>

          {/* GRAPHIQUE POIDS CORPOREL */}
          {(weightLog.length>1||profile.weight)&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7}}>
              <div style={{fontSize:12,letterSpacing:1}}>📈 POIDS CORPOREL</div>
              <button onClick={()=>{const kg=prompt("Poids aujourd'hui (kg) :");if(kg&&!isNaN(+kg)){const nl=[...weightLog,{date:new Date().toISOString(),kg:+kg}];setWeightLog(nl);sSet("it10-weightlog",nl);}}} style={{background:accent,color:"#fff",border:"none",borderRadius:7,padding:"3px 9px",fontFamily:"Bebas Neue,sans-serif",fontSize:10,cursor:"pointer"}}>+ PESER</button>
            </div>
            {weightLog.length<2
              ?<div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,textAlign:"center",padding:"8px 0"}}>Enregistre ton poids régulièrement pour voir l'évolution.</div>
              :(()=>{
                const data=weightLog.slice(-12);
                const mx=Math.max(...data.map(d=>d.kg)),mn=Math.min(...data.map(d=>d.kg));
                const range=mx-mn||1;const W=260,H=60,PW=Math.max(20,W/data.length);
                const pts=data.map((d,i)=>([i*PW+PW/2,H-5-((d.kg-mn)/range)*(H-14)]));
                let path=`M${pts[0][0]},${pts[0][1]}`;
                for(let i=1;i<pts.length;i++){const cpx=(pts[i-1][0]+pts[i][0])/2;path+=` C${cpx},${pts[i-1][1]} ${cpx},${pts[i][1]} ${pts[i][0]},${pts[i][1]}`;}
                const fill=path+` L${pts[pts.length-1][0]},${H} L${pts[0][0]},${H} Z`;
                const diff=Math.round((data[data.length-1].kg-data[0].kg)*10)/10;
                return<>
                  <div style={{overflowX:"auto"}}>
                    <svg width={data.length*PW} height={H+14} style={{minWidth:"100%",display:"block"}}>
                      <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3B82F6" stopOpacity=".25"/><stop offset="100%" stopColor="#3B82F6" stopOpacity="0"/></linearGradient></defs>
                      <path d={fill} fill="url(#wg)"/>
                      <path d={path} fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round"/>
                      {data.map((d,i)=><g key={i}><circle cx={pts[i][0]} cy={pts[i][1]} r="3.5" fill="#3B82F6" stroke="#fff" strokeWidth="1.5"/><text x={pts[i][0]} y={H+11} textAnchor="middle" fontSize={7} fill="#666">{fmtD(d.date).slice(0,5)}</text><text x={pts[i][0]} y={pts[i][1]-7} textAnchor="middle" fontSize={8} fill="#3B82F6">{d.kg}kg</text></g>)}
                    </svg>
                  </div>
                  <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,marginTop:4}}>
                    Évolution : <b style={{color:diff===0?"#888":diff<0?"#22C55E":"#EF4444"}}>{diff>0?"+":""}{diff}kg</b> sur {data.length} mesures
                  </div>
                </>;
              })()
            }
          </div>}

          {/* RÉCUPÉRATION */}
          {sessions.length>0&&(()=>{
            const last=sessions[sessions.length-1];
            const hoursAgo=Math.round((Date.now()-new Date(last.date).getTime())/3600000);
            const vol=last.totalKg||0,dur=last.durationMin||45;
            const intensity=vol>1500||dur>75?"high":vol>800||dur>50?"medium":"low";
            const recH={high:48,medium:36,low:24}[intensity];
            const pct=Math.min(100,Math.round((hoursAgo/recH)*100));
            const remain=Math.max(0,recH-hoursAgo);
            const col=pct>=100?"#22C55E":pct>=60?"#F59E0B":"#EF4444";
            const label=pct>=100?"Prêt à t'entraîner ! 💪":pct>=60?"Presque récupéré...":"Récupération en cours...";
            const R=24,circ=2*Math.PI*R;
            return<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:13,letterSpacing:1,marginBottom:9,fontWeight:600,fontFamily:"DM Sans,sans-serif"}}>🧬 RÉCUPÉRATION</div>
              <div style={{display:"flex",alignItems:"center",gap:11,marginBottom:8}}>
                <div style={{position:"relative",width:58,height:58,flexShrink:0}}>
                  <svg width="58" height="58" style={{transform:"rotate(-90deg)"}}><circle cx="29" cy="29" r={R} fill="none" stroke={T.border} strokeWidth="5"/><circle cx="29" cy="29" r={R} fill="none" stroke={col} strokeWidth="5" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ*(1-pct/100)}/></svg>
                  <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Bebas Neue,sans-serif",fontSize:12,color:col}}>{pct}%</div>
                </div>
                <div style={{flex:1}}>
                  <div style={{fontSize:11,color:col,marginBottom:3}}>{label}</div>
                  <div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif",lineHeight:1.5}}>
                    Dernière séance : il y a {hoursAgo}h · {vol}kg · {dur}min
                    {remain>0&&<><br/>Récupération complète dans ~{remain}h</>}
                  </div>
                </div>
              </div>
              <div style={{background:T.card2,borderRadius:8,padding:"7px 10px",fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.text,lineHeight:1.5}}>
                {intensity==="high"?"🔴 Séance intense — 48h de repos conseillées. Fais de la mobilité ou du cardio léger.":intensity==="medium"?"🟡 Séance modérée — 36h de repos. Un entraînement léger est possible demain.":"🟢 Séance légère — 24h de repos. Tu peux reprendre aujourd'hui si besoin."}
              </div>
            </div>;
          })()}

          {/* DÉTECTION PLATEAU */}
          {(()=>{
            if(Object.keys(pr).length===0)return null;
            const weeksNoProgress=6;
            const cutoff=new Date();cutoff.setDate(cutoff.getDate()-weeksNoProgress*7);
            const plateau=Object.entries(pr).filter(([,rec])=>new Date(rec.date)<cutoff);
            if(plateau.length===0)return null;
            return<div style={{background:"rgba(245,158,11,.08)",border:"1px solid rgba(245,158,11,.35)",borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:12,letterSpacing:1,color:"#F59E0B",marginBottom:6}}>📉 PLATEAU DÉTECTÉ</div>
              <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.text,marginBottom:7,lineHeight:1.5}}>
                {plateau.length} exercice{plateau.length>1?"s":""}  sans nouveau PR depuis +{weeksNoProgress} semaines. Il est temps de varier !
              </div>
              <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:7}}>
                {plateau.slice(0,4).map(([id,rec])=>{const ex=allEx.find(e=>e.id===id);return ex?<div key={id} style={{background:T.card2,borderRadius:7,padding:"4px 8px",fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted}}>{ex.icon} {tn(ex.name,lang)} — {rec.weight}kg</div>:null;})}
              </div>
              <div style={{background:T.card2,borderRadius:7,padding:"6px 9px",fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,lineHeight:1.5}}>
                💡 Conseils : change le nombre de reps (semaine de décharge), ajoute un exo de variation, ou augmente légèrement le volume.
              </div>
            </div>;
          })()}

          {/* ROADMAP 12 SEMAINES */}
          {sessions.length>=2&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontSize:12,letterSpacing:1}}>🗺️ ROADMAP 12 SEMAINES</div>
              <button onClick={()=>setShowRoadmap(v=>!v)} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:7,padding:"3px 8px",cursor:"pointer",color:T.muted,fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{showRoadmap?"▲":"▼"}</button>
            </div>
            {showRoadmap&&<div style={{marginTop:9}}>
              <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,marginBottom:9,lineHeight:1.5}}>Projections réalistes basées sur tes records actuels (+2.5%/sem) :</div>
              {Object.keys(pr).length===0&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:11,color:T.muted,textAlign:"center",padding:"10px 0"}}>Enregistre des PRs pour voir ta roadmap.</div>}
              {Object.entries(pr).slice(0,4).map(([exId,rec])=>{
                const ex=allEx.find(e=>e.id===exId);if(!ex)return null;
                const rate=0.025;
                return<div key={exId} style={{marginBottom:11}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                    <span style={{fontSize:10,color:T.text}}>{ex.icon} {tn(ex.name,lang)}</span>
                    <span style={{fontSize:10,color:"#F59E0B",fontFamily:"Bebas Neue,sans-serif"}}>Actuel : {rec.weight}kg</span>
                  </div>
                  <div style={{display:"flex",gap:3}}>
                    <div style={{flex:1,background:T.card2,border:`1px solid ${T.border}`,borderRadius:7,padding:"5px",textAlign:"center"}}>
                      <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>NOW</div>
                      <div style={{fontSize:12,color:T.text,fontFamily:"Bebas Neue,sans-serif"}}>{rec.weight}kg</div>
                    </div>
                    {[4,8,12].map(w=>{const proj=Math.round(rec.weight*(1+rate*w)*10)/10;const diff=Math.round((proj-rec.weight)*10)/10;return<div key={w} style={{flex:1,background:w===12?`${accent}18`:T.card2,border:`1px solid ${w===12?accent:T.border}`,borderRadius:7,padding:"5px",textAlign:"center"}}>
                      <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>S{w}</div>
                      <div style={{fontSize:12,color:w===12?accent:"#F59E0B",fontFamily:"Bebas Neue,sans-serif"}}>{proj}kg</div>
                      <div style={{fontSize:7,color:"#22C55E",fontFamily:"DM Sans,sans-serif"}}>+{diff}kg</div>
                    </div>;})}
                  </div>
                </div>;
              })}
              <div style={{background:T.card2,borderRadius:7,padding:"6px 9px",fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,marginTop:4}}>⚠️ Projections théoriques — les résultats varient selon l'entraînement et la nutrition.</div>
            </div>}
          </div>}

          {/* DÉFIS HEBDOMADAIRES */}
          {(()=>{
            const CHALLENGES=[
              {id:"w3",icon:"💪",label:"3 séances cette semaine",target:3,type:"sessions"},
              {id:"w5",icon:"🔥",label:"5 séances cette semaine",target:5,type:"sessions"},
              {id:"kg5k",icon:"⚡",label:"5 000 kg soulevés cette semaine",target:5000,type:"kg"},
              {id:"c3",icon:"🏃",label:"3 cardios cette semaine",target:3,type:"cardio"},
            ];
            const weekAgo=new Date();weekAgo.setDate(weekAgo.getDate()-7);
            const wS=sessions.filter(s=>new Date(s.date)>weekAgo).length;
            const wKg=sessions.filter(s=>new Date(s.date)>weekAgo).reduce((a,s)=>a+(s.totalKg||0),0);
            const wC=cardioLog.filter(c=>new Date(c.date)>weekAgo).length;
            const getCurrent=(type)=>type==="sessions"?wS:type==="kg"?wKg:wC;
            const active=weekChallenge?CHALLENGES.find(c=>c.id===weekChallenge):null;
            return<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:13,letterSpacing:1,marginBottom:8,fontWeight:600,fontFamily:"DM Sans,sans-serif"}}>🏆 DÉFI HEBDOMADAIRE</div>
              {!active
                ?<div>
                  <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,marginBottom:7}}>Choisis ton défi pour cette semaine :</div>
                  <div style={{display:"flex",flexDirection:"column",gap:4}}>
                    {CHALLENGES.map(ch=><button key={ch.id} onClick={()=>{setWeekChallenge(ch.id);sSet("it10-challenge",ch.id);}} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:8,padding:"8px 10px",cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",gap:8}}>
                      <span style={{fontSize:16}}>{ch.icon}</span>
                      <span style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.text}}>{ch.label}</span>
                    </button>)}
                  </div>
                </div>
                :<div>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                    <span style={{fontSize:22}}>{active.icon}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:10,color:T.text,fontFamily:"DM Sans,sans-serif"}}>{active.label}</div>
                      <div style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif",marginTop:2}}>{getCurrent(active.type)} / {active.target} {active.type==="kg"?"kg":active.type==="cardio"?"cardios":"séances"}</div>
                    </div>
                    <button onClick={()=>{setWeekChallenge(null);sSet("it10-challenge",null);}} style={{background:"none",border:"none",color:T.muted,cursor:"pointer",fontSize:10,fontFamily:"Bebas Neue,sans-serif"}}>✕</button>
                  </div>
                  <div style={{height:8,background:T.card2,borderRadius:4,overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${Math.min(100,(getCurrent(active.type)/active.target)*100)}%`,background:getCurrent(active.type)>=active.target?"#22C55E":accent,borderRadius:4,transition:"width .5s"}}/>
                  </div>
                  {getCurrent(active.type)>=active.target&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:12,color:"#22C55E",marginTop:6,textAlign:"center"}}>🎉 DÉFI ACCOMPLI !</div>}
                </div>
              }
            </div>;
          })()}

          {/* OBJECTIFS CHIFFRÉS AVEC DEADLINE */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7}}>
              <div style={{fontSize:12,letterSpacing:1}}>🎯 OBJECTIFS CHIFFRÉS</div>
              <button onClick={()=>setShowGoalForm(v=>!v)} style={{background:accent,color:"#fff",border:"none",borderRadius:7,padding:"3px 9px",fontFamily:"Bebas Neue,sans-serif",fontSize:10,cursor:"pointer"}}>+ AJOUTER</button>
            </div>
            {showGoalForm&&<div style={{background:T.card2,borderRadius:9,padding:10,marginBottom:8}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5,marginBottom:6}}>
                <div><div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:2}}>EXERCICE</div>
                  <select value={goalForm.exId} onChange={e=>setGoalForm(x=>({...x,exId:e.target.value}))} style={{...iStyle,fontSize:10,padding:"5px 6px"}}>
                    {[...EX.upper,...EX.lower].map(e=><option key={e.id} value={e.id}>{tn(e.name,lang)}</option>)}
                  </select>
                </div>
                <div><div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:2}}>OBJECTIF (kg)</div><input type="number" value={goalForm.target} onChange={e=>setGoalForm(x=>({...x,target:e.target.value}))} placeholder="100" style={{...iStyle,textAlign:"center",padding:"5px"}}/></div>
              </div>
              <div style={{marginBottom:6}}><div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:2}}>DEADLINE</div><input type="date" value={goalForm.deadline} onChange={e=>setGoalForm(x=>({...x,deadline:e.target.value}))} style={{...iStyle,fontSize:11,padding:"5px 7px"}}/></div>
              <div style={{display:"flex",gap:5}}>
                <button onClick={()=>{if(!goalForm.target||!goalForm.deadline)return;const g={id:Date.now(),...goalForm};const ng=[...goals2,g];setGoals2(ng);sSet("it10-goals2",ng);setShowGoalForm(false);setGoalForm({exId:"bench",target:"",deadline:""}); }} style={{flex:1,background:accent,color:"#fff",border:"none",borderRadius:7,padding:"7px",fontFamily:"Bebas Neue,sans-serif",fontSize:12,cursor:"pointer"}}>✓ CRÉER</button>
                <button onClick={()=>setShowGoalForm(false)} style={{background:"none",border:`1px solid ${T.border}`,color:T.muted,borderRadius:7,padding:"7px 9px",cursor:"pointer",fontSize:12}}>✕</button>
              </div>
            </div>}
            {goals2.length===0&&!showGoalForm&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,textAlign:"center",padding:"8px 0"}}>Ex: 100kg au bench avant le 1er juin</div>}
            {goals2.map(g=>{
              const ex=allEx.find(e=>e.id===g.exId);
              const cur2=pr[g.exId]?.weight||0;
              const pct=g.target>0?Math.min(100,Math.round((cur2/+g.target)*100)):0;
              const daysLeft=g.deadline?Math.ceil((new Date(g.deadline)-new Date())/86400000):null;
              const done=cur2>= +g.target;
              return<div key={g.id} style={{background:done?"rgba(34,197,94,.08)":T.card2,border:`1px solid ${done?"rgba(34,197,94,.3)":T.border}`,borderRadius:8,padding:"8px 10px",marginBottom:5}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                  <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.text}}>{ex?.icon} {ex?tn(ex.name,lang):g.exId} → <b style={{color:done?"#22C55E":accent}}>{g.target}kg</b></div>
                  <div style={{display:"flex",gap:5,alignItems:"center"}}>
                    {daysLeft!==null&&<span style={{fontSize:8,color:daysLeft<=7?"#EF4444":"#F59E0B",fontFamily:"DM Sans,sans-serif"}}>{daysLeft>0?`J-${daysLeft}`:"Échu"}</span>}
                    <button onClick={()=>{const ng=goals2.filter(x=>x.id!==g.id);setGoals2(ng);sSet("it10-goals2",ng);}} style={{background:"none",border:"none",color:T.muted,cursor:"pointer",fontSize:10}}>✕</button>
                  </div>
                </div>
                <div style={{height:6,background:T.card,borderRadius:3,overflow:"hidden",marginBottom:4}}>
                  <div style={{height:"100%",width:`${pct}%`,background:done?"#22C55E":accent,borderRadius:3,transition:"width .5s"}}/>
                </div>
                <div style={{fontFamily:"DM Sans,sans-serif",fontSize:8,color:T.muted}}>{cur2}kg actuellement · {pct}% {done?"✅ OBJECTIF ATTEINT !":""}</div>
              </div>;
            })}
          </div>

          {/* COMPARAISON MONDIALE */}
          {(()=>{
            const WORLD_AVG={bench:{label:"Développé couché",avg:{beginner:60,intermediate:90,advanced:120,elite:150},icon:"🏋️"},squat:{label:"Squat",avg:{beginner:70,intermediate:110,advanced:150,elite:200},icon:"🦵"},deadlift:{label:"Soulevé de terre",avg:{beginner:80,intermediate:130,advanced:180,elite:250},icon:"⚡"},ohp:{label:"Développé militaire",avg:{beginner:40,intermediate:60,advanced:90,elite:120},icon:"🔺"},pullup:{label:"Tractions",avg:{beginner:0,intermediate:10,advanced:20,elite:30},icon:"🔝"}};
            const myPRs=Object.entries(WORLD_AVG).filter(([id])=>pr[id]);
            if(myPRs.length===0)return null;
            return<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:13,letterSpacing:1,marginBottom:8,fontWeight:600,fontFamily:"DM Sans,sans-serif"}}>🌍 VS MOYENNES MONDIALES</div>
              <div style={{fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,marginBottom:8}}>Comparaison avec les moyennes mondiales par niveau (homme adulte).</div>
              {myPRs.map(([id,data])=>{
                const myW=pr[id]?.weight||0;
                const {beginner:b,intermediate:im,advanced:av,elite:el}=data.avg;
                const label=myW<b?"Débutant 🌱":myW<im?"Intermédiaire 🔥":myW<av?"Avancé ⚡":myW<el?"Élite 👑":"Champion 🏆";
                const col=myW<b?"#888":myW<im?"#F59E0B":myW<av?"#22C55E":myW<el?"#3B82F6":"#8B5CF6";
                const pctOfElite=Math.min(100,Math.round((myW/el)*100));
                return<div key={id} style={{marginBottom:9}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                    <span style={{fontSize:10,color:T.text}}>{data.icon} {data.label}</span>
                    <span style={{fontSize:10,color:col,fontFamily:"Bebas Neue,sans-serif"}}>{myW}kg — {label}</span>
                  </div>
                  <div style={{position:"relative",height:14,background:T.card2,borderRadius:7,overflow:"hidden"}}>
                    <div style={{position:"absolute",height:"100%",width:`${pctOfElite}%`,background:`linear-gradient(90deg,#888,${col})`,borderRadius:7}}/>
                    {[{v:b,l:"Deb"},{v:im,l:"Int"},{v:av,l:"Av"},{v:el,l:"Él"}].map(({v,l})=><div key={l} style={{position:"absolute",top:0,left:`${Math.min(99,(v/el)*100)}%`,height:"100%",width:1,background:"rgba(255,255,255,.3)"}}/>)}
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",marginTop:2,fontFamily:"DM Sans,sans-serif",fontSize:7,color:T.muted}}>
                    <span>Deb:{b}</span><span>Int:{im}</span><span>Av:{av}</span><span>Él:{el}kg</span>
                  </div>
                </div>;
              })}
            </div>;
          })()}

          {/* GALERIE SELFIES */}
          {selfieGallery.length>0&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
            <div style={{fontSize:13,letterSpacing:1,marginBottom:8,fontWeight:600,fontFamily:"DM Sans,sans-serif"}}>📸 GALERIE POST-SÉANCES</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:4}}>
              {[...selfieGallery].reverse().slice(0,9).map(s=>{const photo=s.photoId?photoGet(s.photoId):s.photo;if(!photo)return null;return<div key={s.id} style={{position:"relative",aspectRatio:"1",borderRadius:8,overflow:"hidden",cursor:"pointer"}} onClick={()=>alert(s.analysis||"Pas d'analyse")}>
                <img src={photo} style={{width:"100%",height:"100%",objectFit:"cover"}} alt=""/>
                <div style={{position:"absolute",bottom:0,left:0,right:0,background:"rgba(0,0,0,.65)",padding:"3px 5px"}}>
                  <div style={{fontSize:7,color:"#fff",fontFamily:"DM Sans,sans-serif"}}>{fmtD(s.date)}</div>
                  {s.kg>0&&<div style={{fontSize:7,color:accent,fontFamily:"Bebas Neue,sans-serif"}}>{s.kg}kg</div>}
                </div>
              </div>;})}
            </div>
            {selfieGallery.length>9&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,textAlign:"center",marginTop:5}}>{selfieGallery.length} photos au total</div>}
          </div>}

          {/* Muscle imbalances */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div style={{fontSize:12,letterSpacing:1}}>{L.imbalances}</div>
              <button onClick={()=>setShowImbalances(v=>!v)} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:7,padding:"3px 8px",cursor:"pointer",color:T.muted,fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{showImbalances?"▲":"▼"}</button>
            </div>
            {imbalanceData.alerts.map((a,i)=><div key={i} style={{background:a.type==="danger"?"rgba(239,68,68,.08)":a.type==="warning"?"rgba(245,158,11,.08)":"rgba(34,197,94,.08)",border:`1px solid ${a.type==="danger"?"rgba(239,68,68,.3)":a.type==="warning"?"rgba(245,158,11,.3)":"rgba(34,197,94,.3)"}`,borderRadius:8,padding:"8px 10px",marginBottom:5}}>
              <div style={{fontFamily:"DM Sans,sans-serif",fontSize:11,color:T.text,lineHeight:1.5}}>{a.icon} {tn(a.msg,lang)}</div>
              {a.pct&&<div style={{marginTop:5}}><div style={{height:4,background:T.card2,borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${a.pct}%`,background:a.type==="danger"?"#EF4444":"#F59E0B",borderRadius:3}}/></div><div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif",marginTop:2}}>{tn(a.a,lang)}: {a.pct}% · {tn(a.b,lang)}: {100-a.pct}%</div></div>}
            </div>)}
          </div>

          {/* Auto-program */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div style={{fontSize:12,letterSpacing:1}}>{L.autoProgram}</div>
              <button onClick={()=>setShowAutoProgram(v=>!v)} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:7,padding:"3px 8px",cursor:"pointer",color:T.muted,fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{showAutoProgram?"▲":"▼"}</button>
            </div>
            {showAutoProgram&&<div>
              <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,marginBottom:8,lineHeight:1.5}}>
                Génère un programme hebdomadaire adapté. <b style={{color:"#EF4444"}}>Remplace</b> le programme actuel.
              </div>
              {/* Niveau */}
              <div style={{fontSize:9,color:T.muted,letterSpacing:1,fontFamily:"DM Sans,sans-serif",marginBottom:5}}>TON NIVEAU</div>
              <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:9}}>
                {LEVELS.map(lv=><div key={lv.id} onClick={()=>setAutoProgramLevel(lv.id)} style={{background:autoProgramLevel===lv.id?`${accent}12`:T.card2,border:`2px solid ${autoProgramLevel===lv.id?accent:T.border}`,borderRadius:9,padding:"8px 10px",cursor:"pointer"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:17}}>{lv.icon}</span>
                    <div><div style={{fontSize:10,color:autoProgramLevel===lv.id?accent:T.text,fontFamily:"Bebas Neue,sans-serif"}}>{lv.label}</div><div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{lv.desc}</div></div>
                  </div>
                  {autoProgramLevel===lv.id&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,marginTop:5,lineHeight:1.5,borderTop:`1px solid ${T.border}`,paddingTop:5}}>{lv.detail}</div>}
                </div>)}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
                <div><div style={{fontSize:9,color:T.muted,letterSpacing:1,marginBottom:4,fontFamily:"DM Sans,sans-serif"}}>{lang==="en"?"DAYS/WEEK":lang==="es"?"DÍAS/SEMANA":"JOURS/SEMAINE"}</div>
                  <div style={{display:"flex",gap:3}}>{[2,3,4,5,6].map(d=><button key={d} onClick={()=>setAutoProgramConfig(c=>({...c,days:d}))} style={{flex:1,padding:"7px 0",border:`2px solid ${autoProgramConfig.days===d?accent:T.border}`,borderRadius:7,background:autoProgramConfig.days===d?`${accent}22`:T.card2,color:autoProgramConfig.days===d?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:13}}>{d}</button>)}</div>
                </div>
                <div><div style={{fontSize:9,color:T.muted,letterSpacing:1,marginBottom:4,fontFamily:"DM Sans,sans-serif"}}>{lang==="en"?"WEEKS":lang==="es"?"SEMANAS":"SEMAINES"}</div>
                  <div style={{display:"flex",gap:3}}>{[4,6,8,12].map(w=><button key={w} onClick={()=>setAutoProgramConfig(c=>({...c,weeks:w}))} style={{flex:1,padding:"7px 0",border:`2px solid ${autoProgramConfig.weeks===w?accent:T.border}`,borderRadius:7,background:autoProgramConfig.weeks===w?`${accent}22`:T.card2,color:autoProgramConfig.weeks===w?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:13}}>{w}</button>)}</div>
                </div>
              </div>
              <div style={{background:T.card2,borderRadius:8,padding:"8px 10px",marginBottom:8,fontFamily:"DM Sans,sans-serif",fontSize:11,color:T.muted}}>
                {lang==="en"?"Objective:":lang==="es"?"Objetivo:":"Objectif :"} <b style={{color:accent}}>{tn(OBJECTIVES.find(o=>o.id===profile.objective)?.label||OBJECTIVES[0].label,lang)}</b> · {autoProgramConfig.days} {lang==="en"?"days":lang==="es"?"días":"j"}/sem · {autoProgramConfig.weeks} {lang==="en"?"weeks":lang==="es"?"semanas":"sem"}
              </div>
              <button onClick={applyAutoProgram} style={{width:"100%",background:accent,color:"#fff",border:"none",borderRadius:9,padding:"10px",fontFamily:"Bebas Neue,sans-serif",fontSize:14,cursor:"pointer",letterSpacing:.5}}>
                ✨ {lang==="en"?"GENERATE MY PROGRAM":lang==="es"?"GENERAR MI PROGRAMA":"GÉNÉRER MON PROGRAMME"}
              </button>
            </div>}
          </div>

          {/* Body heatmap */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7}}>
              <div style={{fontSize:12,letterSpacing:1}}>{L.muscleMap}</div>
              <div style={{display:"flex",gap:4}}>
                {["male","female"].map(g=><button key={g} onClick={()=>saveProfile({...profile,gender:g})} style={{padding:"3px 7px",border:`1px solid ${profile.gender===g?accent:T.border}`,borderRadius:7,background:profile.gender===g?`${accent}22`:T.card2,color:profile.gender===g?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{g==="male"?L.male:L.female}</button>)}
              </div>
            </div>
            <BodySVG highlights={bodyHeatmap} mode="heatmap" gender={profile.gender||"male"} accent={accent} T={T} lang={lang}/>
          </div>

          {/* AI Coach */}
          <div style={{marginBottom:8}}>
            <AICoach T={T} accent={accent} sessions={sessions} cardioLog={cardioLog} pr={pr} profile={profile} enabled={aiEnabled} onToggle={()=>{const n=!aiEnabled;setAIEnabled(n);sSet("it10-ai",n);}} onUsed={()=>{const nm={...misc,aiUsed:true};setMisc(nm);sSet("it10-misc",nm);}} lang={lang}/>
          </div>

          {/* PRs */}
          {Object.keys(pr).length>0&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:12,marginBottom:8}}>
            <div style={{fontSize:12,letterSpacing:1,color:"#F59E0B",marginBottom:6}}>{L.records}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:3}}>
              {Object.entries(pr).slice(0,8).map(([id,rec])=>{const ex=allEx.find(e=>e.id===id);if(!ex)return null;return<div key={id} style={{background:T.card2,borderRadius:7,padding:"6px 8px",display:"flex",alignItems:"center",gap:5}}><span style={{fontSize:12}}>{ex.icon}</span><div><div style={{fontSize:8,fontFamily:"DM Sans,sans-serif",color:T.text}}>{tn(ex.name,lang)}</div><div style={{fontSize:14,color:"#F59E0B",lineHeight:1,marginTop:1}}>{rec.weight}kg</div></div></div>;})}
            </div>
          </div>}

          {/* Progression */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:12,marginBottom:8}}>
            <div style={{fontSize:13,letterSpacing:1,marginBottom:8,fontWeight:600,fontFamily:"DM Sans,sans-serif"}}>{L.progression}</div>
            <select value={statsEx} onChange={e=>setStatsEx(e.target.value)} style={{...iStyle,marginBottom:5}}>
              <optgroup label="💪 Upper">{EX.upper.map(e=><option key={e.id} value={e.id}>{e.icon} {tn(e.name,lang)}</option>)}</optgroup>
              <optgroup label="🦵 Lower">{EX.lower.map(e=><option key={e.id} value={e.id}>{e.icon} {tn(e.name,lang)}</option>)}</optgroup>
            </select>
            <div style={{display:"flex",gap:4,marginBottom:6}}>{[{id:"weight",l:"⚖️ Charge"},{id:"volume",l:"📦 Volume"}].map(v=><button key={v.id} onClick={()=>setStatsView(v.id)} style={{flex:1,padding:"4px",border:`1px solid ${statsView===v.id?accent:T.border}`,borderRadius:5,background:statsView===v.id?`${accent}18`:T.card2,color:statsView===v.id?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:10}}>{v.l}</button>)}</div>
            <LineChart data={exStats} vKey={statsView} color={statsView==="weight"?accent:"#3B82F6"} unit="kg"/>
          </div>

          {/* Volume groups */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:12,marginBottom:8}}>
            <div style={{fontSize:13,letterSpacing:1,marginBottom:8,fontWeight:600,fontFamily:"DM Sans,sans-serif"}}>💪 {lang==="en"?"VOLUME BY GROUP":lang==="es"?"VOLUMEN POR GRUPO":"VOLUME PAR GROUPE"}</div>
            <div style={{display:"flex",gap:4,marginBottom:6}}>{[{id:"upper",l:L.upper},{id:"lower",l:L.lower}].map(v=><button key={v.id} onClick={()=>setStatsMusView(v.id)} style={{flex:1,padding:"4px",border:`1px solid ${statsMusView===v.id?accent:T.border}`,borderRadius:5,background:statsMusView===v.id?`${accent}18`:T.card2,color:statsMusView===v.id?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:10}}>{v.l}</button>)}</div>
            <BarChart data={musGroupStats(statsMusView)} vKey="vol" color="#8B5CF6" unit="kg" noDataMsg={L.noData}/>
          </div>

          {/* Cardio stats */}
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:12,marginBottom:8}}>
            <div style={{fontSize:13,letterSpacing:1,marginBottom:8,fontWeight:600,fontFamily:"DM Sans,sans-serif"}}>🏃 {lang==="en"?"CARDIO STATS":lang==="es"?"ESTADÍSTICAS CARDIO":"STATS CARDIO"}</div>
            <div style={{display:"flex",gap:3,marginBottom:6,overflowX:"auto"}}>{CARDIO_TYPES.map(ct=><button key={ct.id} onClick={()=>setCardioStatsType(ct.id)} style={{padding:"3px 6px",border:`2px solid ${cardioStatsType===ct.id?ct.color:T.border}`,borderRadius:12,background:cardioStatsType===ct.id?`${ct.color}18`:T.card2,color:cardioStatsType===ct.id?ct.color:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:9,flexShrink:0}}>{ct.icon} {tn(ct.name,lang)}</button>)}</div>
            <div style={{display:"flex",gap:3,marginBottom:5}}>{[{id:"day",l:"14j"},{id:"month",l:"12m"},{id:"year",l:"Années"}].map(p=><button key={p.id} onClick={()=>setCardioPeriod(p.id)} style={{flex:1,padding:"4px",border:`1px solid ${cardioPeriod===p.id?ctDef.color:T.border}`,borderRadius:5,background:cardioPeriod===p.id?`${ctDef.color}18`:T.card2,color:cardioPeriod===p.id?ctDef.color:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{p.l}</button>)}</div>
            <div style={{display:"flex",gap:3,marginBottom:6}}>{[{id:"dist",l:"📏"},{id:"kcal",l:"🔥"},{id:"time",l:"⏱️"}].map(m=><button key={m.id} onClick={()=>setCardioMetric(m.id)} style={{flex:1,padding:"4px",border:`1px solid ${cardioMetric===m.id?ctDef.color:T.border}`,borderRadius:5,background:cardioMetric===m.id?`${ctDef.color}18`:T.card2,color:cardioMetric===m.id?ctDef.color:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:12}}>{m.l}</button>)}</div>
            <BarChart data={getCardioChart(cardioPeriod,cardioMetric)} vKey={cardioMetric} color={ctDef.color} unit={cardioMetric==="dist"?` ${ctDef.unit}`:cardioMetric==="kcal"?" kcal":" min"} noDataMsg={L.noData}/>
          </div>

          {/* PDF Export */}
          <button onClick={()=>{exportPDF(sessions,cardioLog,pr,profile,earnedBadges,lang);}} style={{width:"100%",background:T.card,border:`1px solid ${T.border}`,borderRadius:10,padding:"10px",fontFamily:"Bebas Neue,sans-serif",fontSize:13,cursor:"pointer",color:T.text,marginBottom:8}}>
            {L.exportPdf} {lang==="en"?"MONTHLY REPORT":lang==="es"?"INFORME MENSUAL":"RAPPORT MENSUEL"}
          </button>

          {sessions.length>0&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:12}}>
            <div style={{fontSize:13,letterSpacing:1,marginBottom:8,fontWeight:600,fontFamily:"DM Sans,sans-serif"}}>{L.lastSessions}</div>
            {[...sessions].reverse().slice(0,5).map(s=><div key={s.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"5px 0",borderBottom:`1px solid ${T.border}`}}>
              <div><div style={{fontSize:10}}>📅 {fmtD(s.date)}</div><div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{Object.keys(s.sets||{}).length} exo · {s.durationMin||"?"}min</div></div>
              <div style={{textAlign:"right"}}><div style={{fontSize:13,color:accent,fontFamily:"Bebas Neue,sans-serif"}}>{s.totalKg}kg</div>{s.kcalBurned>0&&<div style={{fontSize:8,color:"#F59E0B",fontFamily:"DM Sans,sans-serif"}}>🔥 {s.kcalBurned}</div>}<button onClick={()=>deleteSess(s.id)} style={{background:"none",border:"none",color:"#EF4444",cursor:"pointer",fontSize:8}}>🗑️</button></div>
            </div>)}
          </div>}
        </div>}

        {/* PROFIL */}
        {tab==="profil"&&<div className="si">
          <div style={{display:"flex",gap:4,marginBottom:9,overflowX:"auto"}}>
            {[{id:"infos",l:L.infos},{id:"plan",l:L.planTab},{id:"badges",l:L.badgesTab},{id:"theme",l:L.themeTab},{id:"save",l:L.saveTab}].map(t=><button key={t.id} onClick={()=>setProfileTab(t.id)} style={{padding:"5px 9px",border:`2px solid ${profileTab===t.id?accent:T.border}`,borderRadius:11,background:profileTab===t.id?`${accent}18`:T.card,color:profileTab===t.id?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:10,flexShrink:0}}>{t.l}</button>)}
          </div>

          {profileTab==="infos"&&<div>
            {/* Photo + Prénom */}
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:9,background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:14}}>
              <div style={{width:55,height:55,borderRadius:"50%",background:T.card2,border:`3px solid ${accent}`,overflow:"hidden",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}} onClick={()=>document.getElementById("pv10").click()}>
                {profile.photo?<img src={profile.photo} style={{width:"100%",height:"100%",objectFit:"cover"}} alt=""/>:<div style={{fontSize:20}}>👤</div>}
                <input id="pv10" type="file" accept="image/*" style={{display:"none"}} onChange={e=>{const f=e.target.files?.[0];if(f){const r=new FileReader();r.onload=ev=>saveProfile({...profile,photo:ev.target.result});r.readAsDataURL(f);}}}/>
              </div>
              <div style={{flex:1}}><input value={profile.name} onChange={e=>saveProfile({...profile,name:e.target.value})} placeholder="Prénom..." style={{...iStyle,fontSize:15,fontFamily:"Bebas Neue,sans-serif",letterSpacing:1,marginBottom:3}}/></div>
            </div>

            {/* GENRE — en premier, car impacte BMI, macros, mensurations */}
            <div style={{background:T.card,border:`1.5px solid ${profile.gender?T.border:accent}`,borderRadius:14,padding:14,marginBottom:10}}>
              <div style={{fontFamily:"DM Sans,sans-serif",fontSize:13,fontWeight:600,color:T.text,marginBottom:4}}>
                {profile.gender?"✅ Genre":"⚠️ Choisis ton genre"}
              </div>
              <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,marginBottom:10,lineHeight:1.5}}>
                Utilisé pour le calcul du BMI, des macros et des comparaisons de mensurations.
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {[{id:"male",icon:"♂️",label:"Homme",col:"#3B82F6"},{id:"female",icon:"♀️",label:"Femme",col:"#EC4899"}].map(g=><button key={g.id} onClick={()=>saveProfile({...profile,gender:g.id})} style={{padding:"14px 8px",border:`2px solid ${profile.gender===g.id?g.col:T.border}`,borderRadius:12,background:profile.gender===g.id?`${g.col}18`:T.card2,color:profile.gender===g.id?g.col:T.muted,cursor:"pointer",fontFamily:"DM Sans,sans-serif",fontSize:13,fontWeight:600,display:"flex",flexDirection:"column",alignItems:"center",gap:4,transition:"all .15s"}}>
                  <span style={{fontSize:28}}>{g.icon}</span>
                  <span>{g.label}</span>
                  {profile.gender===g.id&&<span style={{fontSize:10,color:g.col}}>✓ Sélectionné</span>}
                </button>)}
              </div>
            </div>
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:6}}>{L.objective}</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:7}}>{OBJECTIVES.map(o=><button key={o.id} onClick={()=>saveProfile({...profile,objective:o.id})} style={{padding:"5px 8px",border:`2px solid ${profile.objective===o.id?o.color:T.border}`,borderRadius:12,background:profile.objective===o.id?`${o.color}18`:T.card2,color:profile.objective===o.id?o.color:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:10}}>{o.icon} {tn(o.label,lang)}</button>)}</div>
              {OBJECTIVES.find(o=>o.id===profile.objective)&&<div style={{background:`${OBJECTIVES.find(o=>o.id===profile.objective).color}10`,borderRadius:7,padding:"6px 9px",fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.text,lineHeight:1.5}}>💡 {tn(OBJECTIVES.find(o=>o.id===profile.objective).tip,lang)}</div>}
            </div>
            {/* Corporel */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:6}}>{L.corporel}</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:7}}>{[{k:"weight",l:lang==="en"?"WEIGHT (kg)":lang==="es"?"PESO (kg)":"POIDS (kg)",ph:"75"},{k:"height",l:lang==="en"?"HEIGHT (cm)":lang==="es"?"ALTURA (cm)":"TAILLE (cm)",ph:"175"}].map(f=><div key={f.k}><div style={{fontSize:7,color:T.muted,letterSpacing:1,marginBottom:2,fontFamily:"DM Sans,sans-serif"}}>{f.l}</div><input type="number" value={profile[f.k]||""} onChange={e=>saveProfile({...profile,[f.k]:e.target.value})} placeholder={f.ph} style={{...iStyle,textAlign:"center",fontSize:16}}/></div>)}</div>
              {profile.weight&&profile.height&&(()=>{
                const bmi=+((profile.weight/(profile.height/100)**2).toFixed(1));
                const age=+(profile.age||30);
                // Deurenberg formula with gender
                const bf=profile.gender==="female"
                  ?Math.max(10,Math.min(50,Math.round((1.2*bmi+0.23*age-5.4)*10)/10))
                  :Math.max(5,Math.min(40,Math.round((1.2*bmi+0.23*age-10.8-5.4)*10)/10));
                const lbl=bmi<18.5?"Insuffisant ⚠️":bmi<25?"Normal ✅":bmi<30?"Surpoids ⚠️":"Obésité 🔴";
                const col=bmi<18.5?"#F59E0B":bmi<25?"#22C55E":bmi<30?"#F59E0B":"#EF4444";
                return<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:5}}>
                  {[{l:"IMC",v:bmi,c:col,sub:lbl},{l:"MASSE GRASSE",v:`${bf}%`,c:"#3B82F6",sub:`~${Math.round(+profile.weight*bf/100)}kg`},{l:"MASSE MAIGRE",v:`${Math.round(+profile.weight*(1-bf/100))}kg`,c:"#22C55E",sub:"muscles+os"}].map(s=><div key={s.l} style={{background:T.card2,borderRadius:10,padding:"8px 6px",textAlign:"center"}}>
                    <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:2}}>{s.l}</div>
                    <div style={{fontSize:15,color:s.c,fontFamily:"Bebas Neue,sans-serif",lineHeight:1}}>{s.v}</div>
                    <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginTop:2,lineHeight:1.2}}>{s.sub}</div>
                  </div>)}
                </div>;
              })()}
            </div>
            {/* CALCULATEUR MACROS */}
            {profile.weight&&profile.objective&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:7}}>🍽️ MACROS RECOMMANDÉS</div>
              {(()=>{
                const w=+profile.weight,obj=profile.objective,gf=profile.gender==="female";
                // Slightly lower for women (smaller muscle mass average)
                const mult=gf?0.88:1;
                const prot={mass:Math.round(w*2.2*mult),strength:Math.round(w*2*mult),cut:Math.round(w*2.4*mult),recomp:Math.round(w*2.2*mult),cardio:Math.round(w*1.6*mult),wellness:Math.round(w*1.6*mult)}[obj]||Math.round(w*2*mult);
                const cal={mass:Math.round(w*(gf?32:35)+250),strength:Math.round(w*(gf?30:33)),cut:Math.round(w*(gf?27:30)-250),recomp:Math.round(w*(gf?29:32)),cardio:Math.round(w*(gf?31:34)),wellness:Math.round(w*(gf?27:30))}[obj]||Math.round(w*(gf?29:32));
                const gluc=Math.round((cal-prot*4)*0.55/4),lip=Math.round((cal-prot*4-gluc*4)/9);
                const o=OBJECTIVES.find(x=>x.id===obj);
                return<>
                  <div style={{fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,marginBottom:8}}>Pour {w}kg · {gf?"femme":"homme"} · objectif {o?.icon} {tn(o?.label||{fr:""},lang)}</div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:5,marginBottom:8}}>
                    {[{l:"KCAL",v:cal,c:"#F59E0B",sub:"/jour"},{l:"PROTÉINES",v:`${prot}g`,c:"#3B82F6",sub:"~2g/kg"},{l:"GLUCIDES",v:`${gluc}g`,c:"#22C55E",sub:"55%"},{l:"LIPIDES",v:`${lip}g`,c:"#8B5CF6",sub:"~25%"}].map(m=><div key={m.l} style={{background:T.card2,borderRadius:10,padding:"8px 4px",textAlign:"center"}}>
                      <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginBottom:1}}>{m.l}</div>
                      <div style={{fontSize:14,color:m.c,fontFamily:"Bebas Neue,sans-serif",lineHeight:1}}>{m.v}</div>
                      <div style={{fontSize:7,color:T.muted,fontFamily:"DM Sans,sans-serif",marginTop:1}}>{m.sub}</div>
                    </div>)}
                  </div>
                  <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,lineHeight:1.5,background:T.card2,borderRadius:9,padding:"8px 10px"}}>💡 {tn(o?.tip||{fr:""},lang)}</div>
                </>;
              })()}
            </div>}
            {/* MENSURATIONS */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:4}}>📏 MENSURATIONS</div>
              <div style={{fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,marginBottom:9,lineHeight:1.5}}>
                Mesure-toi le matin, à jeun, debout, muscles relâchés. Même heure à chaque fois pour des résultats cohérents.
              </div>
              {(()=>{
                // Référentiels par genre et corpulence (poids en kg, mesures en cm)
                // Sources: études anthropométriques moyennes européennes
                const w=+(profile.weight||75),g=profile.gender||"male";
                const NORMS_M={// homme
                  neck:{s:"50-60kg",m:"60-80kg",l:"80kg+",ranges:[[33,35],[36,39],[40,43]],ideal:[37,40]},
                  chest:{s:"50-60kg",m:"60-80kg",l:"80kg+",ranges:[[88,94],[95,105],[106,120]],ideal:[95,105]},
                  waist:{s:"50-60kg",m:"60-80kg",l:"80kg+",ranges:[[70,78],[79,90],[91,105]],ideal:[79,86]},
                  hips:{s:"50-60kg",m:"60-80kg",l:"80kg+",ranges:[[84,90],[91,100],[101,112]],ideal:[90,98]},
                  thighL:{ranges:[[48,54],[52,60],[58,68]],ideal:[54,60]},thighR:{ranges:[[48,54],[52,60],[58,68]],ideal:[54,60]},
                  calfL:{ranges:[[32,36],[35,40],[38,44]],ideal:[35,40]},calfR:{ranges:[[32,36],[35,40],[38,44]],ideal:[35,40]},
                  bicepL:{ranges:[[25,30],[29,35],[33,40]],ideal:[32,38]},bicepR:{ranges:[[25,30],[29,35],[33,40]],ideal:[32,38]},
                  forearmL:{ranges:[[24,27],[26,30],[28,33]],ideal:[27,30]},forearmR:{ranges:[[24,27],[26,30],[28,33]],ideal:[27,30]},
                };
                const NORMS_F={// femme
                  neck:{ranges:[[30,32],[32,35],[35,38]],ideal:[32,34]},
                  chest:{ranges:[[78,86],[84,94],[92,105]],ideal:[84,92]},
                  waist:{ranges:[[60,68],[66,76],[74,88]],ideal:[66,74]},
                  hips:{ranges:[[84,92],[88,98],[96,110]],ideal:[88,96]},
                  thighL:{ranges:[[48,54],[52,58],[56,64]],ideal:[52,58]},thighR:{ranges:[[48,54],[52,58],[56,64]],ideal:[52,58]},
                  calfL:{ranges:[[31,35],[33,38],[36,42]],ideal:[33,37]},calfR:{ranges:[[31,35],[33,38],[36,42]],ideal:[33,37]},
                  bicepL:{ranges:[[22,26],[24,29],[27,33]],ideal:[25,29]},bicepR:{ranges:[[22,26],[24,29],[27,33]],ideal:[25,29]},
                  forearmL:{ranges:[[20,23],[22,25],[24,28]],ideal:[22,25]},forearmR:{ranges:[[20,23],[22,25],[24,28]],ideal:[22,25]},
                };
                const NORMS=g==="female"?NORMS_F:NORMS_M;
                const sizeIdx=w<65?0:w<85?1:2;
                const getSizeLabel=()=>w<65?(g==="female"?"Petite corpulence":"Petite corpulence"):w<85?"Corpulence moyenne":"Corpulence forte";

                const MFIELDS=[
                  {k:"neck",    l:"Cou",          icon:"🔵", tip:"Au milieu du cou, sous la pomme d'Adam, ruban horizontal.",group:null},
                  {k:"chest",   l:"Poitrine",      icon:"💪", tip:"Sous les aisselles, sur les pectoraux. Expire normalement.",group:null},
                  {k:"waist",   l:"Taille",        icon:"⚡", tip:"Au niveau du nombril, ventre relâché. Ne rentre PAS le ventre.",group:null},
                  {k:"hips",    l:"Hanches",       icon:"🍑", tip:"Au point le plus large des hanches/fessiers.",group:null},
                  {k:"thighL",  l:"Cuisse G.",     icon:"🦵", tip:"Mi-cuisses, debout, poids réparti sur les deux jambes.",group:"thigh"},
                  {k:"thighR",  l:"Cuisse D.",     icon:"🦵", tip:"Mi-cuisses, debout, poids réparti sur les deux jambes.",group:"thigh"},
                  {k:"calfL",   l:"Mollet G.",     icon:"👣", tip:"Au point le plus large du mollet, debout, pieds à plat.",group:"calf"},
                  {k:"calfR",   l:"Mollet D.",     icon:"👣", tip:"Au point le plus large du mollet, debout, pieds à plat.",group:"calf"},
                  {k:"bicepL",  l:"Biceps G.",     icon:"💪", tip:"Bras à l'horizontal, détendu. Milieu du biceps.",group:"bicep"},
                  {k:"bicepR",  l:"Biceps D.",     icon:"💪", tip:"Bras à l'horizontal, détendu. Milieu du biceps.",group:"bicep"},
                  {k:"forearmL",l:"Avant-bras G.", icon:"🦾", tip:"Point le plus large de l'avant-bras, bras tendu vers le bas.",group:"forearm"},
                  {k:"forearmR",l:"Avant-bras D.", icon:"🦾", tip:"Point le plus large de l'avant-bras, bras tendu vers le bas.",group:"forearm"},
                ];
                const cur=measures.current||{};
                const hist=measures.history||[];
                const saveMeasure=(k,v)=>{
                  if(!v||isNaN(+v))return;
                  const nc={...cur,[k]:+v};
                  const today=todayISO();
                  const nhist=[...hist.filter(h=>h.date!==today),{date:today,...nc}].slice(-30);
                  const nm={...measures,current:nc,history:nhist};
                  setMeasures(nm);sSet("it10-measures",nm);
                };
                const getStatus=(k,val)=>{
                  if(!val||!NORMS[k])return null;
                  const norm=NORMS[k].ranges[sizeIdx];
                  if(!norm)return null;
                  const v=+val;
                  if(v<norm[0]-3)return{label:"En dessous",color:"#3B82F6",pct:Math.round((v/norm[0])*100)};
                  if(v>norm[1]+3)return{label:"Au dessus",color:"#F59E0B",pct:Math.min(120,Math.round((v/norm[1])*100))};
                  return{label:"Dans la moyenne",color:"#22C55E",pct:Math.round(((v-norm[0])/(norm[1]-norm[0]))*100)};
                };
                return<>
                  <div style={{background:T.card2,borderRadius:9,padding:"8px 10px",marginBottom:10,fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,lineHeight:1.6}}>
                    📏 <b style={{color:T.text}}>Comment se mesurer :</b> matin à jeun, debout, muscles relâchés. Même moment chaque semaine.<br/>
                    ⚖️ Résultats comparés à <b style={{color:accent}}>{getSizeLabel()}</b> ({g==="female"?"femme":"homme"}{profile.weight?`, ${profile.weight}kg`:""}).
                    {!profile.gender&&<span style={{color:"#F59E0B"}}> ⚠️ Configure ton genre dans le profil pour des comparaisons précises.</span>}
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
                    {MFIELDS.map(f=>{
                      const val=cur[f.k]||"";
                      const status=val?getStatus(f.k,val):null;
                      const norm=NORMS[f.k]?.ranges[sizeIdx];
                      const partner=f.group?MFIELDS.find(x=>x.group===f.group&&x.k!==f.k):null;
                      const partnerVal=partner?cur[partner.k]:null;
                      const diff=partnerVal&&val?Math.round((+val-+partnerVal)*10)/10:null;
                      const hasDiff=diff!==null&&diff!==0;
                      return<div key={f.k} style={{background:T.card2,borderRadius:11,padding:"10px 10px"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                          <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,fontWeight:600,color:T.text}}>{f.icon} {f.l}</div>
                          {val&&<div style={{fontFamily:"Bebas Neue,sans-serif",fontSize:16,color:status?.color||accent}}>{val}<span style={{fontSize:9,color:T.muted}}>cm</span></div>}
                        </div>
                        <input type="number" value={val} placeholder="_ _ cm" step="0.5"
                          onChange={e=>saveMeasure(f.k,e.target.value)}
                          style={{...iStyle,textAlign:"center",padding:"8px",fontSize:15,borderRadius:9,marginBottom:4}}/>
                        {norm&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:8,color:T.muted,marginBottom:3}}>Moy. : {norm[0]}–{norm[1]}cm</div>}
                        {status&&<div>
                          <div style={{height:4,background:T.card,borderRadius:3,overflow:"hidden",marginBottom:2}}>
                            <div style={{height:"100%",width:`${Math.min(100,Math.max(5,(status.pct)))}%`,background:status.color,borderRadius:3,transition:"width .4s"}}/>
                          </div>
                          <div style={{fontFamily:"DM Sans,sans-serif",fontSize:8,color:status.color}}>{status.label}</div>
                        </div>}
                        {hasDiff&&<div style={{fontFamily:"DM Sans,sans-serif",fontSize:8,color:Math.abs(diff)>1.5?"#EF4444":"#22C55E",marginTop:2}}>⚖️ Diff G/D : {diff>0?"+":""}{diff}cm{Math.abs(diff)>1.5?" ⚠️":""}</div>}
                        <div style={{fontFamily:"DM Sans,sans-serif",fontSize:7,color:T.muted,marginTop:3,lineHeight:1.3}}>{f.tip}</div>
                      </div>;
                    })}
                  </div>
                  {hist.length>1&&(()=>{
                    const first=hist[0],last2=hist[hist.length-1];
                    const diffs=MFIELDS.filter(f=>first[f.k]&&last2[f.k]).map(f=>({l:f.l,icon:f.icon,d:Math.round((last2[f.k]-first[f.k])*10)/10})).filter(x=>x.d!==0);
                    if(diffs.length===0)return null;
                    return<div style={{background:T.card2,borderRadius:11,padding:"10px 12px"}}>
                      <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,fontWeight:600,color:T.text,marginBottom:7}}>📈 Évolution ({hist.length} prises de mesures)</div>
                      <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                        {diffs.map(x=><div key={x.l} style={{background:T.card,borderRadius:8,padding:"5px 8px",display:"flex",gap:5,alignItems:"center"}}>
                          <span style={{fontSize:11}}>{x.icon}</span>
                          <span style={{fontSize:9,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{x.l}</span>
                          <span style={{fontSize:11,color:x.d>0?"#22C55E":"#3B82F6",fontFamily:"Bebas Neue,sans-serif"}}>{x.d>0?"+":""}{x.d}cm</span>
                        </div>)}
                      </div>
                    </div>;
                  })()}
                </>;
              })()}
            </div>
            {/* Before/After */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:7}}>{L.beforeAfter}</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>{["before","after"].map(k=><div key={k}><div style={{fontSize:8,color:T.muted,letterSpacing:1,marginBottom:3,fontFamily:"DM Sans,sans-serif"}}>{k==="before"?L.before:L.after}</div>
                <div style={{height:80,background:T.card2,borderRadius:7,overflow:"hidden",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",border:`2px dashed ${T.border}`}} onClick={()=>document.getElementById(`bap10-${k}`).click()}>
                  {bap[k]?<img src={bap[k]} style={{width:"100%",height:"100%",objectFit:"cover"}} alt=""/>:<div style={{textAlign:"center"}}><div style={{fontSize:18}}>📷</div></div>}
                  <input id={`bap10-${k}`} type="file" accept="image/*" style={{display:"none"}} onChange={e=>{const f=e.target.files?.[0];if(f){const r=new FileReader();r.onload=ev=>{const nb={...bap,[k]:ev.target.result};setBap(nb);sSet("it10-bap",nb);};r.readAsDataURL(f);}}}/>
                </div></div>)}
              </div>
            </div>
            {/* Notifs */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:14}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:4}}>{L.notifications}</div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted}}>{lang==="en"?"Timer alert":lang==="es"?"Alerta temporizador":"Alerte chrono"}</div>
                <button onClick={async()=>{if("Notification"in window){if(Notification.permission!=="granted")await Notification.requestPermission();const n=!notifEnabled;setNotifEnabled(n);sSet("it10-notif",n);}}} style={{padding:"5px 11px",background:notifEnabled?"#22C55E":accent,color:"#fff",border:"none",borderRadius:7,fontFamily:"Bebas Neue,sans-serif",fontSize:11,cursor:"pointer"}}>{notifEnabled?"✅ ON":"⭕ OFF"}</button>
              </div>
            </div>
          </div>}

          {profileTab==="plan"&&<div>
            <div style={{fontSize:14,letterSpacing:2,marginBottom:9}}>{L.autoProgram}</div>
            <div style={{background:T.card2,borderRadius:9,padding:"9px 11px",marginBottom:9,fontFamily:"DM Sans,sans-serif",fontSize:11,color:T.muted,lineHeight:1.5}}>
              {lang==="en"?"Generate an auto-program or manually add exercises to each day.":lang==="es"?"Genera un programa automático o añade ejercicios manualmente.":"Génère un programme automatique ou ajoute manuellement des exercices."}
            </div>
            <button onClick={()=>setShowAutoProgram(v=>!v)} style={{width:"100%",marginBottom:7,background:T.card,border:`1px solid ${T.border}`,borderRadius:9,padding:"12px",fontFamily:"Bebas Neue,sans-serif",fontSize:12,cursor:"pointer",color:T.text}}>✨ {lang==="en"?"AUTO-GENERATE":lang==="es"?"AUTO-GENERAR":"AUTO-GÉNÉRER"}</button>
            {showAutoProgram&&<div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:12,marginBottom:9}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:9}}>
                <div><div style={{fontSize:8,color:T.muted,letterSpacing:1,marginBottom:4,fontFamily:"DM Sans,sans-serif"}}>{lang==="en"?"DAYS/WEEK":lang==="es"?"DÍAS/SEM":"JOURS/SEM"}</div><div style={{display:"flex",gap:3}}>{[2,3,4,5,6].map(d=><button key={d} onClick={()=>setAutoProgramConfig(c=>({...c,days:d}))} style={{flex:1,padding:"6px 0",border:`2px solid ${autoProgramConfig.days===d?accent:T.border}`,borderRadius:6,background:autoProgramConfig.days===d?`${accent}22`:T.card2,color:autoProgramConfig.days===d?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:12}}>{d}</button>)}</div></div>
                <div><div style={{fontSize:8,color:T.muted,letterSpacing:1,marginBottom:4,fontFamily:"DM Sans,sans-serif"}}>{lang==="en"?"WEEKS":lang==="es"?"SEMANAS":"SEMAINES"}</div><div style={{display:"flex",gap:3}}>{[4,6,8,12].map(w=><button key={w} onClick={()=>setAutoProgramConfig(c=>({...c,weeks:w}))} style={{flex:1,padding:"6px 0",border:`2px solid ${autoProgramConfig.weeks===w?accent:T.border}`,borderRadius:6,background:autoProgramConfig.weeks===w?`${accent}22`:T.card2,color:autoProgramConfig.weeks===w?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:12}}>{w}</button>)}</div></div>
              </div>
              <button onClick={applyAutoProgram} style={{width:"100%",background:accent,color:"#fff",border:"none",borderRadius:8,padding:"12px",fontFamily:"Bebas Neue,sans-serif",fontSize:13,cursor:"pointer"}}>✨ {lang==="en"?"GENERATE":lang==="es"?"GENERAR":"GÉNÉRER"}</button>
            </div>}
            <div style={{display:"flex",gap:3,marginBottom:9}}>
              {daysArr.map((d,i)=>{const count=(program[i]||[]).length,isToday=todayIdx===i;return<button key={i} onClick={()=>setPlanDay(i)} style={{flex:1,padding:"6px 1px",border:`2px solid ${planDay===i?accent:isToday?`${accent}50`:T.border}`,borderRadius:7,background:planDay===i?`${accent}18`:isToday?`${accent}08`:T.card,color:planDay===i?accent:T.text,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:9,display:"flex",flexDirection:"column",alignItems:"center",gap:1}}>
                <span>{d}</span>{count>0?<span style={{background:planDay===i?accent:"#444",color:"#fff",fontSize:7,padding:"1px 3px",borderRadius:4}}>{count}</span>:<span style={{fontSize:7,opacity:.2}}>—</span>}
              </button>;})}
            </div>
            {(program[planDay]||[]).length>0&&<div style={{background:T.card,border:`1px solid ${accent}44`,borderRadius:10,padding:9,marginBottom:8}}>
              <div style={{fontSize:10,color:accent,marginBottom:5}}>✅ {daysFullArr[planDay]} — {(program[planDay]||[]).length}</div>
              {(program[planDay]||[]).map(id=>{const ex=allEx.find(e=>e.id===id);if(!ex)return null;return<div key={id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"4px 0",borderBottom:`1px solid ${T.border}`}}><div style={{display:"flex",alignItems:"center",gap:5}}><span style={{fontSize:11}}>{ex.icon}</span><span style={{fontSize:9}}>{tn(ex.name,lang)}</span></div><button onClick={()=>toggleProg(planDay,id)} style={{background:"none",border:"none",color:"#EF4444",cursor:"pointer",fontSize:11}}>✕</button></div>;})}
            </div>}
            <div style={{fontSize:9,color:T.muted,letterSpacing:1,marginBottom:5}}>+ {lang==="en"?"ADD MANUALLY":lang==="es"?"AÑADIR MANUALMENTE":"AJOUTER MANUELLEMENT"}</div>
            <div style={{display:"flex",gap:5,marginBottom:7}}>{[{id:"upper",l:L.upper},{id:"lower",l:L.lower}].map(g=><button key={g.id} onClick={()=>setPlanSub(g.id)} style={{flex:1,padding:"6px",border:`2px solid ${planSub===g.id?accent:T.border}`,borderRadius:8,background:planSub===g.id?`${accent}18`:T.card,color:planSub===g.id?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:11}}>{g.l}</button>)}</div>
            {[...new Set(EX[planSub].map(e=>e.grp))].map(grp=><div key={grp} style={{marginBottom:7}}><div style={{fontSize:8,color:T.muted,letterSpacing:1,marginBottom:3,borderBottom:`1px solid ${T.border}`,paddingBottom:2,fontFamily:"DM Sans,sans-serif",fontWeight:600}}>{grp.toUpperCase()}</div><div style={{display:"flex",flexWrap:"wrap",gap:3}}>{EX[planSub].filter(e=>e.grp===grp).map(ex=>{const inDay=(program[planDay]||[]).includes(ex.id);return<button key={ex.id} onClick={()=>toggleProg(planDay,ex.id)} style={{padding:"3px 6px",border:`1px solid ${inDay?accent:T.border}`,borderRadius:9,background:inDay?`${accent}18`:T.card2,color:inDay?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{ex.icon} {tn(ex.name,lang)}{inDay&&" ✓"}</button>;})}</div></div>)}
            {/* Stretches */}
            <div style={{marginTop:8,borderTop:`1px solid ${T.border}`,paddingTop:9}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <div style={{fontSize:11,letterSpacing:1}}>🤸 STRETCHING</div>
                <button onClick={()=>{setStrCat("all");setStrTimer({id:STRETCHES[0].id,elapsed:0,running:true});}} style={{background:`${accent}18`,border:`1px solid ${accent}44`,borderRadius:7,padding:"3px 8px",cursor:"pointer",color:accent,fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>▶ ROUTINE FIN DE SÉANCE</button>
              </div>
              <div style={{display:"flex",gap:3,marginBottom:6,overflowX:"auto"}}>{[{id:"all",l:"All"},{id:"upper",l:"💪"},{id:"lower",l:"🦵"},{id:"full",l:"🌀"}].map(c=><button key={c.id} onClick={()=>setStrCat(c.id)} style={{padding:"3px 7px",border:`2px solid ${strCat===c.id?accent:T.border}`,borderRadius:10,background:strCat===c.id?`${accent}18`:T.card2,color:strCat===c.id?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:9,flexShrink:0}}>{c.l}</button>)}</div>
              {STRETCHES.filter(s=>strCat==="all"||s.cat===strCat).map(s=>{const active=strTimer.id===s.id,pct=active&&s.dur>0?(strTimer.elapsed/s.dur)*100:0,done=active&&strTimer.elapsed>=s.dur;return<div key={s.id} style={{background:T.card,border:`1px solid ${active?accent:T.border}`,borderRadius:9,padding:"8px 9px",marginBottom:4}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:active?5:0}}><div style={{display:"flex",alignItems:"center",gap:5}}><span style={{fontSize:13}}>{s.icon}</span><div><div style={{fontSize:10}}>{s.name}</div><div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{s.muscle} · {s.dur}s</div></div></div><button onClick={()=>{if(active&&strTimer.running)setStrTimer(t=>({...t,running:false}));else if(active&&!strTimer.running&&!done)setStrTimer(t=>({...t,running:true}));else setStrTimer({id:s.id,elapsed:0,running:true});}} style={{minWidth:56,height:28,background:active?(done?"#22C55E":`${accent}22`):accent,border:`2px solid ${active?(done?"#22C55E":accent):"transparent"}`,borderRadius:7,cursor:"pointer",color:active?(done?"#fff":accent):"#fff",fontFamily:"Bebas Neue,sans-serif",fontSize:9}}>{!active?L.start:done?L.done:strTimer.running?L.pause:"▶"}</button></div>
                {active&&<div><div style={{height:3,background:T.card2,borderRadius:2,overflow:"hidden",marginBottom:2}}><div style={{height:"100%",width:`${pct}%`,background:done?"#22C55E":accent,borderRadius:2,transition:"width 1s linear"}}/></div><span style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{fmt(strTimer.elapsed)} / {fmt(s.dur)}</span>{done&&<span style={{color:"#22C55E",fontFamily:"DM Sans,sans-serif",fontSize:8,marginLeft:6}}>{L.finished}</span>}</div>}
              </div>;})}
            </div>
          </div>}

          {profileTab==="badges"&&<div>
            <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,marginBottom:7}}>{earnedBadges.length} / {BADGES_DEF.length} badges débloqués 🎉</div>
            <div style={{height:5,background:T.card2,borderRadius:3,overflow:"hidden",marginBottom:9}}><div style={{height:"100%",width:`${(earnedBadges.length/BADGES_DEF.length)*100}%`,background:accent,borderRadius:3,transition:"width .5s"}}/></div>
            <div style={{display:"grid",gridTemplateColumns:"1fr",gap:4}}>
              {BADGES_DEF.map(b=>{const earned=earnedBadges.find(e=>e.id===b.id);const eDate=badgeDates[b.id];return<div key={b.id} style={{background:T.card,border:`1px solid ${earned?`${accent}44`:"rgba(255,255,255,.04)"}`,borderRadius:9,padding:"9px 11px",opacity:earned?1:.45,display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:19,filter:earned?"none":"grayscale(1)"}}>{b.icon}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:10,color:earned?accent:T.text}}>{tn(b.label,lang)}</div>
                  <div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif",marginTop:1}}>{tn(b.desc,lang)}</div>
                  {earned&&eDate
                    ?<div style={{fontSize:8,color:"#22C55E",fontFamily:"DM Sans,sans-serif",marginTop:2}}>✅ {new Date(eDate).toLocaleDateString("fr-FR",{day:"2-digit",month:"short",year:"numeric"})}</div>
                    :<div style={{fontSize:8,color:"#F59E0B",fontFamily:"DM Sans,sans-serif",marginTop:2}}>🎯 {tn(b.why||b.desc,lang)}</div>
                  }
                </div>
                {earned&&<span style={{fontSize:14}}>✅</span>}
              </div>;})}
            </div>
          </div>}

          {profileTab==="theme"&&<div>
            {/* Langue */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:8}}>{L.lang}</div>
              <div style={{display:"flex",gap:6}}>
                {[{id:"fr",l:"🇫🇷 Français"},{id:"en",l:"🇬🇧 English"},{id:"es",l:"🇪🇸 Español"}].map(lng=><button key={lng.id} onClick={()=>setLang(lng.id)} style={{flex:1,padding:"8px 5px",border:`2px solid ${lang===lng.id?accent:T.border}`,borderRadius:9,background:lang===lng.id?`${accent}18`:T.card2,color:lang===lng.id?accent:T.muted,cursor:"pointer",fontFamily:"DM Sans,sans-serif",fontSize:12,fontWeight:600}}>{lng.l}</button>)}
              </div>
            </div>
            {/* Style de thème */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:8}}>🎨 STYLE DES CARTES</div>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                {[{id:"default",label:"Standard",desc:"Style classique IronTrack",preview:"border-radius:12px"},{id:"neon",label:"Néon ⚡",desc:"Bordures lumineuses avec halo"},{id:"minimal",label:"Minimaliste",desc:"Coins carrés, épuré"},{id:"glass",label:"Glass 🪟",desc:"Effet verre dépoli"}].map(st=><button key={st.id} onClick={()=>{setThemeStyle(st.id);sSet("it10-themestyle",st.id);}} style={{background:themeStyle===st.id?`${accent}15`:T.card2,border:`2px solid ${themeStyle===st.id?accent:T.border}`,borderRadius:9,padding:"9px 12px",cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",gap:10}}>
                  <div style={{width:28,height:28,borderRadius:themeStyle===st.id&&st.id==="minimal"?3:st.id==="glass"?10:8,background:themeStyle===st.id?accent:`${accent}33`,border:`2px solid ${accent}`,boxShadow:st.id==="neon"&&themeStyle===st.id?`0 0 8px ${accent}`:"none",flexShrink:0}}/>
                  <div><div style={{fontSize:10,color:themeStyle===st.id?accent:T.text,fontFamily:"Bebas Neue,sans-serif"}}>{st.label}</div><div style={{fontSize:8,color:T.muted,fontFamily:"DM Sans,sans-serif"}}>{st.desc}</div></div>
                  {themeStyle===st.id&&<span style={{marginLeft:"auto",color:accent,fontSize:12}}>✓</span>}
                </button>)}
              </div>
            </div>
            {/* Colors */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:8}}>{L.color}</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:5}}>
                {THEME_COLORS.map(tc=><button key={tc.id} onClick={()=>setAccent(tc.v)} style={{height:40,borderRadius:8,background:tc.v,border:`3px solid ${accent===tc.v?"#fff":"transparent"}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"DM Sans,sans-serif",fontSize:9,color:"#fff",fontWeight:600}}>{accent===tc.v?"✓ ":""}{tc.label}</button>)}
              </div>
            </div>
            {/* Dark mode */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:7}}>{L.darkMode}</div>
              <div style={{display:"flex",gap:6}}>{[{l:`🌙 ${lang==="en"?"Dark":lang==="es"?"Oscuro":"Sombre"}`,v:true},{l:`☀️ ${lang==="en"?"Light":lang==="es"?"Claro":"Clair"}`,v:false}].map(m=><button key={m.l} onClick={()=>setDark(m.v)} style={{flex:1,padding:"12px",border:`2px solid ${dark===m.v?accent:T.border}`,borderRadius:9,background:dark===m.v?`${accent}18`:T.card2,color:dark===m.v?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:11}}>{m.l}</button>)}</div>
            </div>
            {/* Vibration */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:7}}>{L.vibration}</div>
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                {Object.entries(VIBRATION_PATTERNS).map(([id,v])=><button key={id} onClick={()=>{setVibPat(id);vibrate(v.pattern);}} style={{padding:"5px 10px",border:`2px solid ${vibPat===id?accent:T.border}`,borderRadius:9,background:vibPat===id?`${accent}18`:T.card2,color:vibPat===id?accent:T.muted,cursor:"pointer",fontFamily:"Bebas Neue,sans-serif",fontSize:10}}>{tn(v.label,lang)}</button>)}
              </div>
            </div>
            {/* Journal d'entraînement */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:14}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7}}>
                <div style={{fontSize:11,letterSpacing:1}}>💬 JOURNAL D'ENTRAÎNEMENT</div>
                <button onClick={()=>setShowJournal(v=>!v)} style={{background:T.card2,border:`1px solid ${T.border}`,borderRadius:6,padding:"2px 7px",cursor:"pointer",color:T.muted,fontFamily:"Bebas Neue,sans-serif",fontSize:8}}>{showJournal?"▲":"▼"}</button>
              </div>
              {showJournal&&<>
                <div style={{fontFamily:"DM Sans,sans-serif",fontSize:9,color:T.muted,marginBottom:7}}>Note tes ressentis, tes douleurs, ta motivation du jour...</div>
                <textarea value={journalInput} onChange={e=>setJournalInput(e.target.value)} placeholder="Aujourd'hui je me suis senti..." style={{...iStyle,resize:"vertical",minHeight:70,fontSize:11,padding:"8px 10px",fontFamily:"DM Sans,sans-serif",lineHeight:1.5}} />
                <button onClick={()=>{if(!journalInput.trim())return;const today=todayISO();const nj={...journal,[today]:journalInput.trim()};setJournal(nj);sSet("it10-journal",nj);setJournalInput("");}} style={{width:"100%",background:accent,color:"#fff",border:"none",borderRadius:8,padding:"8px",fontFamily:"Bebas Neue,sans-serif",fontSize:12,cursor:"pointer",marginTop:6,marginBottom:8}}>💾 SAUVEGARDER</button>
                {Object.entries(journal).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,5).map(([date,note])=><div key={date} style={{background:T.card2,borderRadius:8,padding:"8px 10px",marginBottom:5}}>
                  <div style={{fontSize:8,color:accent,fontFamily:"DM Sans,sans-serif",marginBottom:3,letterSpacing:.5}}>{new Date(date).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"})}</div>
                  <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.text,lineHeight:1.5}}>{note}</div>
                  <button onClick={()=>{const nj={...journal};delete nj[date];setJournal(nj);sSet("it10-journal",nj);}} style={{background:"none",border:"none",color:T.muted,cursor:"pointer",fontSize:8,marginTop:3,fontFamily:"DM Sans,sans-serif"}}>🗑️ Supprimer</button>
                </div>)}
              </>}
            </div>
          </div>}

          {profileTab==="save"&&<div>
            {/* Share */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:11,padding:14,marginBottom:10}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:4}}>{L.share}</div>
              <div style={{fontFamily:"DM Sans,sans-serif",fontSize:10,color:T.muted,marginBottom:7,lineHeight:1.4}}>{lang==="en"?"Share with a unique code.":lang==="es"?"Comparte con un código único.":"Partage avec un code unique."}</div>
              <div style={{display:"flex",gap:5,marginBottom:6}}>
                <input value={shareMyCode} onChange={e=>setShareMyCode(e.target.value.replace(/\s/g,""))} placeholder={lang==="en"?"My code (e.g. alex)":lang==="es"?"Mi código (ej: alex)":"Mon code (ex: alex)"} style={{flex:1,background:T.input,border:`1px solid ${T.border}`,color:T.text,borderRadius:7,padding:"6px 9px",fontFamily:"DM Sans,sans-serif",fontSize:11,outline:"none"}}/>
                <button onClick={()=>{if(!shareMyCode.trim())return setShareMsg("❌");try{const d={sessions,cardioLog,pr,goals,program,profile,measures,publishedAt:new Date().toISOString()};localStorage.setItem(`it10-share-${shareMyCode.trim().toLowerCase()}`,JSON.stringify(d));setShareMsg(`✅ Code: "${shareMyCode.trim().toLowerCase()}"`);}catch{setShareMsg("❌");}}} style={{background:accent,color:"#fff",border:"none",borderRadius:7,padding:"6px 10px",fontFamily:"Bebas Neue,sans-serif",fontSize:12,cursor:"pointer"}}>{L.publish}</button>
              </div>
              <div style={{display:"flex",gap:5}}>
                <input value={shareImpCode} onChange={e=>setShareImpCode(e.target.value.replace(/\s/g,""))} placeholder={lang==="en"?"Other's code":lang==="es"?"Código del otro":"Code de l'autre"} style={{flex:1,background:T.input,border:`1px solid ${T.border}`,color:T.text,borderRadius:7,padding:"6px 9px",fontFamily:"DM Sans,sans-serif",fontSize:11,outline:"none"}}/>
                <button onClick={()=>{try{const raw=localStorage.getItem(`it10-share-${shareImpCode.trim().toLowerCase()}`);if(!raw)return setShareMsg("❌");const d=JSON.parse(raw);if(d.sessions)setSessions(d.sessions);if(d.cardioLog)setCardioLog(d.cardioLog);if(d.pr)setPr(d.pr);if(d.goals)setGoals(d.goals);if(d.program)setProgram(d.program);if(d.profile)setProfile(d.profile);if(d.measures)setMeasures(d.measures);setShareMsg(`✅ "${shareImpCode}" OK`);}catch{setShareMsg("❌");}}} style={{background:T.card2,color:T.text,border:`1px solid ${T.border}`,borderRadius:7,padding:"6px 10px",fontFamily:"Bebas Neue,sans-serif",fontSize:12,cursor:"pointer"}}>{L.importBtn}</button>
              </div>
              {shareMsg&&<div style={{marginTop:6,fontFamily:"DM Sans,sans-serif",fontSize:10,color:shareMsg.startsWith("✅")?"#22C55E":"#EF4444"}}>{shareMsg}</div>}
            </div>
            {/* Local backup */}
            <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:14}}>
              <div style={{fontSize:11,letterSpacing:1,marginBottom:8}}>💾 {lang==="en"?"LOCAL BACKUP":lang==="es"?"COPIA LOCAL":"SAUVEGARDE LOCALE"}</div>
              <button onClick={()=>{const d={sessions,cardioLog,pr,goals,program,profile,measures,badgeDates,misc,date:new Date().toISOString()};const b=new Blob([JSON.stringify(d,null,2)],{type:"application/json"});const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download=`irontrack-v10-${todayISO()}.json`;a.click();URL.revokeObjectURL(u);}} style={{width:"100%",background:accent,color:"#fff",border:"none",borderRadius:8,padding:"12px",fontFamily:"Bebas Neue,sans-serif",fontSize:13,cursor:"pointer",marginBottom:6}}>{L.export}</button>
              <label style={{display:"block",width:"100%",background:T.card2,color:T.text,border:`1px solid ${T.border}`,borderRadius:8,padding:"12px",fontFamily:"Bebas Neue,sans-serif",fontSize:13,cursor:"pointer",textAlign:"center"}}>{L.importData}<input type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f){const r=new FileReader();r.onload=ev=>{try{const d=JSON.parse(ev.target.result);if(d.sessions)setSessions(d.sessions);if(d.cardioLog)setCardioLog(d.cardioLog);if(d.pr)setPr(d.pr);if(d.goals)setGoals(d.goals);if(d.program)setProgram(d.program);if(d.profile)setProfile(d.profile);if(d.measures)setMeasures(d.measures);if(d.badgeDates)setBadgeDates(d.badgeDates);if(d.misc)setMisc(d.misc);}catch{}};r.readAsText(f);}}} style={{display:"none"}}/></label>
            </div>
          </div>}
        </div>}

        {showRest&&<RestOverlay onClose={()=>setShowRest(false)} T={T} accent={accent} notifEnabled={notifEnabled} vibPat={vibPat} lang={lang}/>}
        {showHIIT&&<HIITOverlay onClose={()=>setShowHIIT(false)} T={T} accent={accent} vibPat={vibPat} lang={lang}/>}
      </div>

      {/* NAV */}
      <div style={{background:T.card,borderTop:`1px solid ${T.border}`,display:"flex",flexShrink:0,paddingBottom:"env(safe-area-inset-bottom,0px)"}}>
        {TABS.map(t=>{
          const active=tab===t.id;
          return<button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,padding:"8px 2px 7px",border:"none",background:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:2,position:"relative",transition:"opacity .1s"}}>
            {active&&<div style={{position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",width:24,height:2.5,background:accent,borderRadius:"0 0 3px 3px"}}/>}
            <span style={{fontSize:active?17:15,filter:active?"none":"grayscale(.3)",transition:"all .15s",transform:active?"translateY(-1px)":"none"}}>{t.icon}</span>
            <span style={{fontFamily:"DM Sans,sans-serif",fontSize:9,fontWeight:active?600:400,color:active?accent:T.muted,letterSpacing:active?.5:0,transition:"all .15s"}}>{t.label}</span>
          </button>;
        })}
      </div>
    </div>
  );
}
