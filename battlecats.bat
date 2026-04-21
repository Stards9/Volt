@echo off
setlocal enabledelayedexpansion
color 0e
title THE BATTLE CATS

goto TITLE

:TITLE
cls
echo.
echo  +--------------------------------------------------+
echo  ^|                                                  ^|
echo  ^|        T H E   B A T T L E   C A T S            ^|
echo  ^|                                                  ^|
echo  ^|    (=..=)  (=..=)  (=..=)  (=..=)  (=..=)      ^|
echo  ^|                                                  ^|
echo  ^|             Fan Text Recreation v1.0             ^|
echo  ^|                                                  ^|
echo  +--------------------------------------------------+
echo.
echo               Press ENTER to Start
echo.
pause >/dev/null

:MAIN_MENU
cls
echo  +--------------------------------------------------+
echo  ^|            THE BATTLE CATS                       ^|
echo  +--------------------------------------------------+
echo  ^|                                                  ^|
echo  ^|    [1]   Chapter 1 - Empire of Cats              ^|
echo  ^|    [2]   Cat Compendium                          ^|
echo  ^|    [0]   Exit Game                               ^|
echo  ^|                                                  ^|
echo  +--------------------------------------------------+
echo.
set /p mc=   Select: 
if "!mc!"=="1" goto CHAPTER1
if "!mc!"=="2" goto COMPENDIUM
if "!mc!"=="0" exit
goto MAIN_MENU

:COMPENDIUM
cls
echo  +--------------------------------------------------+
echo  ^|             CAT COMPENDIUM                       ^|
echo  +--------------------------------------------------+
echo.
echo    (=..=)   BASIC CAT
echo             HP: 250   ATK:  8   Cost: 20
echo             Your most reliable frontline cat.
echo.
echo    [=..=]   TANK CAT
echo             HP: 800   ATK:  5   Cost: 50
echo             High HP. Absorbs massive damage.
echo.
echo   /=..=\    AXE CAT
echo             HP: 350   ATK: 20   Cost: 40
echo             Strikes hard with a massive axe.
echo.
echo    *=..=*   GROSS CAT
echo             HP: 450   ATK: 15   Cost: 60
echo             Area attack! Damages ALL enemies.
echo.
echo    ~=..=~   COW CAT
echo             HP: 200   ATK: 12   Cost: 30
echo             Blazing fast! Rushes the enemy base.
echo.
echo  +--------------------------------------------------+
echo   Press ENTER to return
pause >/dev/null
goto MAIN_MENU

:CHAPTER1
cls
echo  +--------------------------------------------------+
echo  ^|       CHAPTER 1: EMPIRE OF CATS                 ^|
echo  +--------------------------------------------------+
echo  ^|                                                  ^|
echo  ^|   [1]   1-1  Korea      Difficulty:  Easy        ^|
echo  ^|   [2]   1-2  Egypt      Difficulty:  Normal      ^|
echo  ^|   [3]   1-3  Peru       Difficulty:  Hard        ^|
echo  ^|                                                  ^|
echo  ^|   [0]   Back to Menu                             ^|
echo  ^|                                                  ^|
echo  +--------------------------------------------------+
echo.
set /p sc=   Select Stage: 
if "!sc!"=="1" (
    set SNAME=1-1 Korea
    set EBHP=150
    set EBMAX=150
    set ESPAWN=4
    set EHPP=80
    set EATK=10
    set ENAME=Doge
    goto INIT_BATTLE
)
if "!sc!"=="2" (
    set SNAME=1-2 Egypt
    set EBHP=200
    set EBMAX=200
    set ESPAWN=3
    set EHPP=120
    set EATK=15
    set ENAME=Snache
    goto INIT_BATTLE
)
if "!sc!"=="3" (
    set SNAME=1-3 Peru
    set EBHP=300
    set EBMAX=300
    set ESPAWN=2
    set EHPP=180
    set EATK=25
    set ENAME=Gory
    goto INIT_BATTLE
)
if "!sc!"=="0" goto MAIN_MENU
goto CHAPTER1

:INIT_BATTLE
set YBHP=300
set YBMAX=300
set CATP=0
set CATPMAX=200
set TURN=0
set STURN=0
set CATC=0
set CATTHP=0
set CATTATK=0
set ENMC=0
set ENMTHP=0
set ENMTATK=0
set MSG=Stage start! Deploy your cats to fight!

:BATTLE
set /a TURN+=1
set /a CATP+=20
if !CATP! gtr !CATPMAX! set CATP=!CATPMAX!

set /a STURN+=1
if !STURN! geq !ESPAWN! (
    set /a ENMC+=1
    set /a ENMTHP+=!EHPP!
    set /a ENMTATK+=!EATK!
    set STURN=0
    set MSG=!ENAME! has appeared on the field!
)

if !CATC! gtr 0 (
    if !ENMC! gtr 0 (
        set /a ENMTHP-=!CATTATK!
        set /a CATTHP-=!ENMTATK!
        if !ENMTHP! leq 0 (
            set ENMC=0
            set ENMTHP=0
            set ENMTATK=0
            set MSG=Enemies defeated! Cats push forward!
        )
        if !CATTHP! leq 0 (
            set CATC=0
            set CATTHP=0
            set CATTATK=0
            set MSG=Your cats fell! Deploy more!
        )
    ) else (
        set /a EBHP-=!CATTATK!
        set MSG=Cats are striking the enemy base!
    )
) else (
    if !ENMC! gtr 0 (
        set /a YBHP-=!ENMTATK!
        set MSG=Enemy is attacking your base! Deploy cats!
    )
)

if !EBHP! leq 0 goto WIN
if !YBHP! leq 0 goto LOSE

call :MAKEBAR !YBHP! !YBMAX! 10
set YBAR=!BAR!
call :MAKEBAR !EBHP! !EBMAX! 10
set EBAR=!BAR!
call :MAKEBAR !CATP! !CATPMAX! 20
set PBAR=!BAR!

cls
echo  +--------------------------------------------------+
echo  ^| STAGE: !SNAME!                        TURN: !TURN!
echo  +--------------------------------------------------+
echo  ^| YOUR BASE  [!YBAR!]  !YBHP! HP
echo  ^| ENEMY BASE [!EBAR!]  !EBHP! HP
echo  +--------------------------------------------------+
echo  ^| BATTLE FIELD:
if !CATC! gtr 0 (
    if !ENMC! gtr 0 (
        echo  ^|  [BASE] (c)(c)(c) -^<FIGHT^>- [E][E][E] [ENEMY]
    ) else (
        echo  ^|  [BASE] (c)(c)(c) --------^>^>^> [ENEMY BASE]
    )
) else (
    if !ENMC! gtr 0 (
        echo  ^|  [BASE] ^<^<^<-------- [E][E][E]   [ENEMY BASE]
    ) else (
        echo  ^|  [BASE] . . . . . . . . . .  [ENEMY BASE]
    )
)
echo  ^|  Cats on field: !CATC!    Enemies on field: !ENMC!
echo  +--------------------------------------------------+
echo  ^| CAT POWER: [!PBAR!] !CATP!/!CATPMAX!
echo  +--------------------------------------------------+
echo  ^|  [1] Basic Cat   HP:250  ATK: 8  Cost:20
echo  ^|  [2] Tank Cat    HP:800  ATK: 5  Cost:50
echo  ^|  [3] Axe Cat     HP:350  ATK:20  Cost:40
echo  ^|  [4] Gross Cat   HP:450  ATK:15  Cost:60
echo  ^|  [5] Cow Cat     HP:200  ATK:12  Cost:30
echo  +--------------------------------------------------+
echo  ^|  [A] Advance Turn    [R] Retreat to Menu
echo  +--------------------------------------------------+
echo  ^| ^> !MSG!
echo  +--------------------------------------------------+
echo.
set /p action=   Action: 

if /i "!action!"=="r" goto CHAPTER1
if /i "!action!"=="a" (
    set MSG=Turn advanced.
    goto BATTLE
)
if "!action!"=="1" (
    if !CATP! geq 20 (
        set /a CATP-=20
        set /a CATC+=1
        set /a CATTHP+=250
        set /a CATTATK+=8
        set MSG=Basic Cat deployed!
    ) else (set MSG=Not enough Cat Power! Need 20.)
    goto BATTLE
)
if "!action!"=="2" (
    if !CATP! geq 50 (
        set /a CATP-=50
        set /a CATC+=1
        set /a CATTHP+=800
        set /a CATTATK+=5
        set MSG=Tank Cat deployed!
    ) else (set MSG=Not enough Cat Power! Need 50.)
    goto BATTLE
)
if "!action!"=="3" (
    if !CATP! geq 40 (
        set /a CATP-=40
        set /a CATC+=1
        set /a CATTHP+=350
        set /a CATTATK+=20
        set MSG=Axe Cat deployed!
    ) else (set MSG=Not enough Cat Power! Need 40.)
    goto BATTLE
)
if "!action!"=="4" (
    if !CATP! geq 60 (
        set /a CATP-=60
        set /a CATC+=1
        set /a CATTHP+=450
        set /a CATTATK+=15
        set MSG=Gross Cat deployed!
    ) else (set MSG=Not enough Cat Power! Need 60.)
    goto BATTLE
)
if "!action!"=="5" (
    if !CATP! geq 30 (
        set /a CATP-=30
        set /a CATC+=1
        set /a CATTHP+=200
        set /a CATTATK+=12
        set MSG=Cow Cat deployed!
    ) else (set MSG=Not enough Cat Power! Need 30.)
    goto BATTLE
)
set MSG=Unknown input. Use 1-5 to deploy, A to advance, R to retreat.
goto BATTLE

:WIN
cls
echo.
echo  +--------------------------------------------------+
echo  ^|                                                  ^|
echo  ^|           ***  STAGE CLEAR!  ***                 ^|
echo  ^|                                                  ^|
echo  ^|   Stage  : !SNAME!                               ^|
echo  ^|   Turns  : !TURN!                                ^|
echo  ^|   Base HP: !YBHP! remaining                      ^|
echo  ^|                                                  ^|
echo  ^|   (=..=) MEOW! Great work, commander!            ^|
echo  ^|                                                  ^|
echo  +--------------------------------------------------+
echo.
echo   Press ENTER to return to stage select
pause >/dev/null
goto CHAPTER1

:LOSE
cls
echo.
echo  +--------------------------------------------------+
echo  ^|                                                  ^|
echo  ^|            ***  DEFEAT...  ***                   ^|
echo  ^|                                                  ^|
echo  ^|   Stage: !SNAME!                                 ^|
echo  ^|   Your base was destroyed on turn !TURN!.         ^|
echo  ^|                                                  ^|
echo  ^|   Deploy cats faster next time!                  ^|
echo  ^|                                                  ^|
echo  +--------------------------------------------------+
echo.
echo   Press ENTER to try again
pause >/dev/null
goto CHAPTER1

:MAKEBAR
set /a _f=(%~1 * %~3) / %~2
if !_f! lss 0 set _f=0
if !_f! gtr %~3 set _f=%~3
set /a _e=%~3 - !_f!
set BAR=
:_MBF
if !_f! leq 0 goto _MBE
set BAR=!BAR!=
set /a _f-=1
goto _MBF
:_MBE
if !_e! leq 0 goto _MBD
set "BAR=!BAR! "
set /a _e-=1
goto _MBE
:_MBD
exit /b
