/* Themes. lists = public YouTube playlists, videos = single videos. Edit this file to add or change a theme. */
const THEMES = [
  { id: 'rock', name: 'Malay rock kapak', note: 'Slam, Febians and more', color: '#7a1f2b', lists: ['PL_MQDxT-cQnDqtALozj7QUvOdzTitTs73'] },
  { id: 'slow', name: 'Malay slow rock', note: '80s and 90s favourites', color: '#b03a12', lists: ['PLai9KoVKZ3EBAezvuYQ9_aIfe2tvYiEO8'] },
  { id: 'melayu', name: 'Malay hits', note: 'Siti Nurhaliza, Saleem, Spring', color: '#0b6e5f', lists: ['PLE6VRgCndfrXRM_rHqaHGjh1kZPfoxzSO', 'PLIbRVyjeu4EcdpU-wBvOjUqjhb_MdidMB'] },
  { id: 'jiwang', name: 'Lagu jiwang', note: 'Heartbreak songs', color: '#8a1c62', lists: ['PL2b8ueuAHr5YT2YenLuMbOK7-9dEjRNTS', 'PLB0E685F38F9F0998', 'PLGoTV92CGs6flfKz8tmt9itxH8nKvLbJh'] },
  { id: 'ramlee', name: 'P. Ramlee classics', note: 'Evergreen Malay songs', color: '#4a4038', lists: ['PLGgxMOSr79otIEeK2mpUaU3E12Zo_23UT'], videos: ['_mb5-HkU2H0', 'TA3a_mAVE-k', 'Vdr3CrLFvtk', '3CjMBc7cOFs', 'KNKsR3k21bg', 'Sw4s9XHbegg', 'FkzlHH2jqsI', 'acS8opboSQ8', 'WzObTASq1E8', '51SghkjnQ0s', 'xIEKlsj5SgM', 'jSCPXzJ_pXY', 'Ihko80jX7JQ', 'UOl3CPAEECQ', 'v4RrH4s2L5w'] },
  { id: 'iban', name: 'Lagu Iban', note: 'Songs from Sarawak', color: '#9b3d00', lists: [], videos: ['u_F8Q-wRm2E', 'cqfDYVQEfWs', 'IhSOdy6pInQ', 'KbEInElyWYk', '557KN1G7wvQ', 'aKJaK5og1a0', 'Jy_AhnNlCWE', '49IMqDOHClc', 'I25QPD0ySko', 'E7UwNG2fazY', 'l1wCSZ6e9KM', 'VibhmROyhE4', '_fJujNBP9r4', 'seBOPD3_W3U', 'yCCyydKKHok', 'DGIT4qirXXU', 'mFoUKCn0Q-M', '4A6QPtzl9G0', 'rcS0nR4ukK8', 'urPPeN2urNI', 'dOrhooVRdQk', 'YYfXfjr1isg', 'F9RTM88IKyA', 'PG6zlvkgsYU', 'FTxmS5uok74'], any: true },
  { id: 'duet', name: 'Malay duets', note: 'Sing with a partner', color: '#5a2ca0', lists: ['PL_MQDxT-cQnDMKqBdZ1yqdb1fBygZ4H0r'] },
  { id: 'raya', name: 'Hari Raya', note: 'Aidilfitri songs', color: '#0f7a35', lists: ['PLIMIOm5Cj_kCRc2_By33Xcm_7kUkNIhYc', 'PLIbRVyjeu4Ec6_PC6gzvJld3rxHnw3SBv'], videos: ['FUr-2VjYwlU', 'EzoINC48IGs', 'wUpTYhMjulk', 'apJV3D1Nwpc', 'Bm8V6BJMJWg', 'qNldhn1ot_0', 'XPrUlTLfmLY', 'zSltdBiZ0z8', 'FN0H4vVigmw', 'jwwYCq0bWWY'] },
  { id: 'english', name: 'English classics', note: '60s hits, crooners, My Way', color: '#1d4fbf', lists: ['PL1hBdPd2aztl4qjY0_DTG51F-x-CT5LJo', 'PL1hBdPd2aztlHoHJ_BnnUR6P4FZP-4f7R', 'PLAciPHROzKC5Vki91wpq_UK-OMhYS2CCk'] },
  { id: 'party', name: 'English pop', note: 'Adele, Bruno Mars, Ed Sheeran', color: '#c41466', lists: ['PLAciPHROzKC6xVuleqGpL5b1Ddc_-Unj4', 'PL1hBdPd2aztk-cbXJI0fUkltHW4JgjUWA'] },
  { id: 'e80', name: 'English 70s and 80s', note: 'ABBA, Queen, Whitney', color: '#6a2a86', lists: ['PL1hBdPd2aztkjYTr1MXkxBir5Lo3Hk--4', 'PL1hBdPd2aztmnQMInqIIhJMOz9TUABxjy'] },
  { id: 'e90', name: 'English 90s and 2000s', note: 'Boybands to pop rock', color: '#2f4858', lists: ['PL1hBdPd2aztlvGB8FNGHCUW1MzM3x4AF8', 'PL1hBdPd2aztkwbxeF2EmOje3Abxk5Jgh0'] },
  { id: 'eduet', name: 'English duets', note: 'Two voices', color: '#0a6683', lists: ['PLydSK9UA6fyN4GYwEnVnPwIZgfB956Zwb', 'PLAciPHROzKC6xH9rx_nV2OBBFqQmu2B0M'] },
  { id: 'country', name: 'Country', note: 'Easy singalongs', color: '#7a4a0c', lists: ['PL1hBdPd2aztk6r1d3E5Syway_DPMe_vr8', 'PL9E69A8DABCCE2A4C'] },
  { id: 'chinese', name: 'Chinese songs', note: '卡拉OK 伴奏', color: '#b3161b', lists: ['PLv3qxksYLwDPgBhUMv09QE71OVqUMFzMn', 'PLDLgLt_AhDkOdhZeiDn_eMyfKUwhQVaSb', 'PL61cyPguHn_x9Y7TvkZR0jZcXOR_I3_sw'] },
  { id: 'indo', name: 'Indonesian pop', note: 'Armada, Rossa, Peterpan', color: '#a02c2c', lists: ['PLdhUaBrg59z_ZGhR1YDa3x5fzs-jvW40V'] },
  { id: 'dangdut', name: 'Dangdut', note: 'Old and new', color: '#8a5200', lists: ['PLZ49VAhlXou1tV0yenOPWJGYm5vQ-7OHx'] },
  { id: 'kids', name: 'Kids and Disney', note: 'Lagu kanak-kanak too', color: '#0070a8', lists: ['PLIbRVyjeu4EflqAt60MXJay5a3rSSbpf7', 'PL1hBdPd2aztl6wuFGCpa0yqEKFzxrDjOj'] }
];
