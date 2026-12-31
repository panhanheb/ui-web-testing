/** Accounts with a page under /github. The API answers only for these. The details stand in when GitHub refuses a profile lookup. */
export const githubAccounts: Record<string, { name: string, joined: string }> = {
  panhanheb: { name: 'Nheb Panha', joined: '2024-12-12' },
  MrVannet: { name: 'Im Vannet', joined: '2024-03-05' },
  Seyha121996: { name: 'Tha Seyha', joined: '2020-06-25' },
  krouchvanyda: { name: 'Krouch Vanyda', joined: '2019-01-08' },
  'Sopheak-HUN': { name: 'Sopheak HUN', joined: '2022-08-18' },
  MOMPANHA1: { name: 'MOM PANHA', joined: '2024-01-09' },
  THYCHANTHOEURN: { name: 'Thy Chanthoeurn', joined: '2023-08-13' },
}
export const githubUsers = Object.keys(githubAccounts)
