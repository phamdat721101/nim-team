---
source: https://github.com/wormhole-foundation/connect-w/blob/62f8216d726513240240bee3b20b8ffd1a436daa/src/deployments/RLUSD.json
type: url
title: connect-w/src/deployments/RLUSD.json at 62f8216d726513240240bee3b20b8ffd1a436daa · wormhole-foundation/connect-w · GitHub
chunk: 1
total_chunks: 1
heading_path: []
content_hash: 9d307bbc11cec5a1f6a2372903527f4061df2ae0f448eb7f051f18fd0cc83ab6
ingested_at: 2026-06-06T05:48:56.934Z
---

Skip to content
You signed in with another tab or window. Reload to refresh your session.
You signed out in another tab or window. Reload to refresh your session.
You switched accounts on another tab or window. Reload to refresh your session.
Dismiss alert
{{ message }}
wormhole-foundation
/
connect-w
Public
Notifications
You must be signed in to change notification settings
Fork
2
Star
0
Files Expand file tree
62f8216d726513240240bee3b20b8ffd1a436daa
/RLUSD.json
Copy path
Blame
More file actions
Blame
More file actions
Latest commit
History
History
History
130 lines (130 loc) · 5.12 KB
62f8216
/RLUSD.json
Top
File metadata and controls
Code
Blame
130 lines (130 loc) · 5.12 KB
Raw
Copy raw file
Download raw file
Open symbols panel Edit and raw actions
1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24
25
26
27
28
29
30
31
32
33
34
35
36
37
38
39
40
41
42
43
44
45
46
47
48
49
50
51
52
53
54
55
56
57
58
59
60
61
62
63
64
65
66
67
68
69
70
71
72
73
74
75
76
77
78
79
80
81
82
83
84
85
86
87
88
89
90
91
92
93
94
95
96
97
98
99
100
101
102
103
104
105
106
107
108
109
110
111
112
113
114
115
116
117
118
119
120
121
122
123
124
125
126
127
128
129
130
{
"network": "Mainnet",
"chains": {
"Base": {
"version": "1.1.0",
"mode": "burning",
"paused": false,
"owner": "0x395886E76217Ae8Ac89340a51083667582D68722",
"manager": "0x2a71afb11F4633A2681EAa19A01C47990f67E938",
"token": "0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258",
"transceivers": {
"threshold": 1,
"wormhole": {
"address": "0x7B17Afd3A51ca042cB70A8A334BC4f171fd74089",
"pauser": "0x395886E76217Ae8Ac89340a51083667582D68722"
}
},
"limits": {
"outbound": "0.000000000000000000",
"inbound": {
"Ethereum": "0.000000000000000000",
"Optimism": "50000000.000000000000000000",
"Unichain": "50000000.000000000000000000",
"Ink": "0.000000000000000000"
}
},
"pauser": "0x395886E76217Ae8Ac89340a51083667582D68722"
},
"Ethereum": {
"version": "1.1.0",
"mode": "burning",
"paused": false,
"owner": "0x395886E76217Ae8Ac89340a51083667582D68722",
"manager": "0x2a71afb11F4633A2681EAa19A01C47990f67E938",
"token": "0x8292Bb45bf1Ee4d140127049757C2E0fF06317eD",
"transceivers": {
"threshold": 1,
"wormhole": {
"address": "0x7B17Afd3A51ca042cB70A8A334BC4f171fd74089",
"pauser": "0x395886E76217Ae8Ac89340a51083667582D68722"
}
},
"limits": {
"outbound": "0.000000000000000000",
"inbound": {
"Base": "50000000.000000000000000000",
"Optimism": "50000000.000000000000000000",
"Unichain": "50000000.000000000000000000",
"Ink": "50000000.000000000000000000"
}
},
"pauser": "0x395886E76217Ae8Ac89340a51083667582D68722"
},
"Ink": {
"version": "1.1.0",
"mode": "burning",
"paused": false,
"owner": "0x395886E76217Ae8Ac89340a51083667582D68722",
"manager": "0x2a71afb11F4633A2681EAa19A01C47990f67E938",
"token": "0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258",
"transceivers": {
"threshold": 1,
"wormhole": {
"address": "0x7B17Afd3A51ca042cB70A8A334BC4f171fd74089",
"pauser": "0x395886E76217Ae8Ac89340a51083667582D68722"
}
},
"limits": {
"outbound": "0.000000000000000000",
"inbound": {
"Base": "50000000.000000000000000000",
"Ethereum": "0.000000000000000000",
"Optimism": "50000000.000000000000000000",
"Unichain": "50000000.000000000000000000"
}
},
"pauser": "0x395886E76217Ae8Ac89340a51083667582D68722"
},
"Optimism": {
"version": "1.1.0",
"mode": "burning",
"paused": false,
"owner": "0x395886E76217Ae8Ac89340a51083667582D68722",
"manager": "0x2a71afb11F4633A2681EAa19A01C47990f67E938",
"token": "0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258",
"transceivers": {
"threshold": 1,
"wormhole": {
"address": "0x7B17Afd3A51ca042cB70A8A334BC4f171fd74089",
"pauser": "0x395886E76217Ae8Ac89340a51083667582D68722"
}
},
"limits": {
"outbound": "0.000000000000000000",
"inbound": {
"Base": "0.000000000000000000",
"Ethereum": "0.000000000000000000",
"Unichain": "0.000000000000000000",
"Ink": "0.000000000000000000"
}
},
"pauser": "0x395886E76217Ae8Ac89340a51083667582D68722"
},
"Unichain": {
"version": "1.1.0",
"mode": "burning",
"paused": false,
"owner": "0x395886E76217Ae8Ac89340a51083667582D68722",
"manager": "0x2a71afb11F4633A2681EAa19A01C47990f67E938",
"token": "0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258",
"transceivers": {
"threshold": 1,
"wormhole": {
"address": "0x7B17Afd3A51ca042cB70A8A334BC4f171fd74089",
"pauser": "0x395886E76217Ae8Ac89340a51083667582D68722"
}
},
"limits": {
"outbound": "0.000000000000000000",
"inbound": {
"Base": "0.000000000000000000",
"Ethereum": "0.000000000000000000",
"Optimism": "50000000.000000000000000000",
"Ink": "0.000000000000000000"
}
},
"pauser": "0x395886E76217Ae8Ac89340a51083667582D68722"
}
}
}
You can’t perform that action at this time.
