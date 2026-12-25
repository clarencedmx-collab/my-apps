/* Themes. lists = public YouTube playlists, videos = single videos. Edit this file to add or change a theme. */
const THEMES = [
  { id: 'rock', name: 'Malay rock kapak', note: 'Slam, Febians and more', color: '#7a1f2b', lists: ['PL_MQDxT-cQnDqtALozj7QUvOdzTitTs73'] },
  { id: 'slow', name: 'Malay slow rock', note: '80s and 90s favourites', color: '#b03a12', lists: ['PLai9KoVKZ3EBAezvuYQ9_aIfe2tvYiEO8'] },
  { id: 'melayu', name: 'Malay hits', note: 'Siti Nurhaliza, Saleem, Spring', color: '#0b6e5f', lists: ['PLE6VRgCndfrXRM_rHqaHGjh1kZPfoxzSO', 'PLIbRVyjeu4EcdpU-wBvOjUqjhb_MdidMB'] },
  { id: 'jiwang', name: 'Lagu jiwang', note: 'Heartbreak songs', color: '#8a1c62', lists: ['PL2b8ueuAHr5YT2YenLuMbOK7-9dEjRNTS', 'PLB0E685F38F9F0998', 'PLGoTV92CGs6flfKz8tmt9itxH8nKvLbJh'] },
  { id: 'ramlee', name: 'P. Ramlee classics', note: 'Evergreen Malay songs', color: '#4a4038', lists: ['PLGgxMOSr79otIEeK2mpUaU3E12Zo_23UT'] },
  { id: 'iban', name: 'Lagu Iban', note: 'Songs from Sarawak', color: '#9b3d00', lists: ['PLLlvcOlTyY1ZFr2LiSOWPAkUj5DKGqT6O', 'PLpjIuHw1-FPyYgg7dkGPS4mvDY-z4pmGY'], any: true },
  { id: 'duet', name: 'Malay duets', note: 'Sing with a partner', color: '#5a2ca0', lists: ['PL_MQDxT-cQnDMKqBdZ1yqdb1fBygZ4H0r'] },
  { id: 'raya', name: 'Hari Raya', note: 'Aidilfitri songs', color: '#0f7a35', lists: ['PLIMIOm5Cj_kCRc2_By33Xcm_7kUkNIhYc', 'PLIbRVyjeu4Ec6_PC6gzvJld3rxHnw3SBv'], videos: ['FUr-2VjYwlU', 'EzoINC48IGs', 'wUpTYhMjulk', 'apJV3D1Nwpc', 'Bm8V6BJMJWg', 'qNldhn1ot_0', 'XPrUlTLfmLY', 'zSltdBiZ0z8', 'FN0H4vVigmw', 'jwwYCq0bWWY'] },
  { id: 'english', name: 'English classics', note: 'Six decades of hits', color: '#1d4fbf', lists: ['PL8D4Iby0Bmm-g8xzHZUzNmj25Jf_N-Nnc'] },
  { id: 'party', name: 'Party starters', note: 'Get everyone singing', color: '#c41466', lists: ['PL8D4Iby0Bmm-uQIcbRfHeUMd_YDSZDA39'] },
  { id: 'e80', name: 'English 70s and 80s', note: 'ABBA, Queen, Whitney', color: '#6a2a86', lists: ['PL8D4Iby0Bmm9mgl4ibZUd0K8VFUpBTAdG', 'PL8D4Iby0Bmm9YIOqqHPRWWIL3Eb7GR2pq'] },
  { id: 'eduet', name: 'English duets', note: 'Two voices', color: '#0a6683', lists: ['PLBXUDwJU8lxFa52cCL7oRQ0kKHd68--45'], any: true },
  { id: 'country', name: 'Country', note: 'Easy singalongs', color: '#7a4a0c', lists: ['PL8D4Iby0Bmm_xsVaNYD6GXby1XFdSeaU0'] },
  { id: 'chinese', name: 'Chinese songs', note: '卡拉OK 伴奏', color: '#b3161b', lists: ['PLv3qxksYLwDPgBhUMv09QE71OVqUMFzMn', 'PLDLgLt_AhDkOdhZeiDn_eMyfKUwhQVaSb', 'PL61cyPguHn_x9Y7TvkZR0jZcXOR_I3_sw'] },
  { id: 'indo', name: 'Indonesian pop', note: 'Armada, Rossa, Peterpan', color: '#a02c2c', lists: ['PLdhUaBrg59z_ZGhR1YDa3x5fzs-jvW40V'] },
  { id: 'dangdut', name: 'Dangdut', note: 'Old and new', color: '#8a5200', lists: ['PLZ49VAhlXou1tV0yenOPWJGYm5vQ-7OHx'] },
  { id: 'kids', name: 'Kids and Disney', note: 'Lagu kanak-kanak too', color: '#0070a8', lists: ['PLIbRVyjeu4EflqAt60MXJay5a3rSSbpf7', 'PL8D4Iby0Bmm9DM_LC_2MEwqidYODgXsNw'], any: true }
];
