/** What visitors sent and an admin approved. Nobody and nothing is verified before that. */
export function useApproved() {
  const { data: approved } = useFetch('/api/requests', { key: 'community', default: () => [] as SharedItem[] })
  /** GitHub usernames in small letters, because GitHub ignores capitals too. */
  const verifiedUsers = computed(() => approved.value.filter(item => item.kind === 'profile').map(item => item.folder.toLowerCase()))
  const verifiedPackages = computed(() => approved.value.filter(item => item.kind === 'verify-package').map(item => item.name))
  return { approved, verifiedUsers, verifiedPackages }
}
