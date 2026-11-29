# Audio check

**1 line(s) flagged.**

Whisper (small) listened to each line clip. Language = what it heard, unprompted. Match = how close its transcript is to the text, with the language set (1.00 = identical). Japanese and Chinese scores run lower because Whisper writes its own mix of kanji and kana, or simplified forms. Amen lines are never flagged (Whisper calls a lone amen English). Whisper has weak Latin and often names it Slovenian or Italian.

## zh

| Line | Language heard | Match | Whisper heard |
|---|---|---|---|
| 1 | zh (1.00) | 0.86 | 我们在天上的富 |
| 2 | zh (1.00) | 1.00 | 愿人都尊你的名为圣 |
| 3 | zh (1.00) | 1.00 | 愿你的国降临 |
| 4 | zh (0.99) | 0.93 | 願你的旨意行在地上如同行在天上 |
| 5 | zh (1.00) | 1.00 | 我们日用的饮食今日赐给我们 |
| 6 | zh (0.99) | 0.93 | 连我们的债如同我们免了人的债 |
| 7 ⚠ | zh (1.00) | 0.33 | 不叫我們遇見事態就我們脫離兇惡 |
| 8 | zh (1.00) | 0.62 | 因為國度全餅榮耀全是你的直到永遠 |
| 9 | en (0.82) | 0.00 | Amen |

## ja

| Line | Language heard | Match | Whisper heard |
|---|---|---|---|
| 1 | ja (0.96) | 0.58 | 天に増します 我らの父を |
| 2 | ja (0.97) | 0.65 | ネガワクはミナをあがめさせたまえ |
| 3 | ja (0.95) | 0.53 | 三国を汚せたまえ |
| 4 | ja (0.96) | 0.65 | 見心の天になるごとく 地にもなさせた前 |
| 5 | ja (0.99) | 0.67 | 我らの日用の家庭を今日も与えたまえ |
| 6 | ja (0.94) | 0.71 | 我らに罪を犯すものを我らが許すごとく我らの罪をも許した前 |
| 7 | ja (0.94) | 0.73 | 我らを試みに合わせず、悪より救い出した前 |
| 8 | ja (0.99) | 0.72 | 国と力と坂へとは限りなく 何時のものなればなり |
| 9 | en (0.97) | 0.00 | Amen |
