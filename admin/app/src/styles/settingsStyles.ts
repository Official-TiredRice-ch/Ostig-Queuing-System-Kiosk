import { StyleSheet } from 'react-native';

export const settingsStyles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: 90, // Add padding for top tab bar
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    width: '100%',
    maxWidth: 1400,
    alignSelf: 'center',
    flex: 1,
  },
  header: {
    paddingVertical: 16,
    marginBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    flexWrap: 'wrap',
  },
  headerTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
  },
  headerSubtitle: {
    marginTop: 6,
    fontSize: 15,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0A7EA4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userBadgeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
  },
  userRole: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  grid: {
    gap: 16,
  },
  rowGrid: {
    gap: 16,
    marginTop: 16,
  },
  col: {
    minWidth: 0,
    gap: 16,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    padding: 20,
  },
  cardContent: {
    gap: 0,
  },
  cardFooter: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  listRow: {
    borderTopWidth: 1,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowMain: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 13,
    marginTop: 3,
  },
  rowActions: {
    flexDirection: 'row',
    gap: 8,
  },
  btn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  btnPrimary: {
    backgroundColor: '#0A7EA4',
    borderColor: '#0A7EA4',
  },
  btnNeutral: {
    backgroundColor: 'transparent',
    borderColor: '#00000018',
  },
  btnDanger: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  btnNeutralText: {
    fontWeight: '700',
    fontSize: 13,
  },
  tableHeader: {
    borderBottomWidth: 2,
    paddingBottom: 10,
    marginBottom: 4,
    flexDirection: 'row',
    gap: 10,
  },
  th: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    opacity: 0.7,
  },
  tableRow: {
    borderTopWidth: 1,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tableInner: {
    width: '100%',
  },
  tableInnerNarrow: {
    minWidth: 620,
  },
  activityTableNarrow: {
    minWidth: 850,
  },
  td: {
    fontSize: 14,
    fontWeight: '500',
  },
  tableSwitchCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCreate: {
    backgroundColor: '#10B981',
  },
  actionUpdate: {
    backgroundColor: '#3B82F6',
  },
  actionDelete: {
    backgroundColor: '#EF4444',
  },
  actionLogin: {
    backgroundColor: '#8B5CF6',
  },
  actionLogout: {
    backgroundColor: '#F59E0B',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 11,
  },
  viewMoreContainer: {
    marginTop: 12,
    alignItems: 'center',
  },
  viewMoreButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  viewMoreText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sliderBlock: {
    marginTop: 12,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sliderLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  sliderValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sliderButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#00000010',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderButtonText: {
    fontSize: 18,
    fontWeight: '700',
  },
  sliderTrack: {
    flex: 1,
    height: 10,
    borderRadius: 99,
    backgroundColor: '#00000012',
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#0A7EA4',
  },
  field: {
    marginTop: 12,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 7,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  swatch: {
    width: 46,
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#00000020',
    marginBottom: 4,
  },
  uploadBox: {
    borderWidth: 1,
    borderColor: '#00000018',
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#00000005',
  },
  uploadTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  sysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 12,
  },
  sysRowStack: {
    flexDirection: 'column',
    alignItems: 'stretch',
    justifyContent: 'flex-start',
  },
  sysToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  sysLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  sysValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  sysInput: {
    width: 92,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    textAlign: 'center',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 14,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  paginationButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paginationButtonText: {
    fontSize: 18,
    fontWeight: '600',
  },
  paginationNumbers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  paginationNumber: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paginationNumberText: {
    fontSize: 14,
    fontWeight: '600',
  },
  paginationDots: {
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 4,
  },
  modalForm: {
    gap: 12,
  },
  modalField: {
    gap: 8,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#00000008',
  },
});

export const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  overlayPress: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modal: {
    width: '100%',
    maxWidth: 520,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#00000010',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    paddingRight: 12,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00000010',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  modalText: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#00000010',
  },
  modalBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    minWidth: 110,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnCancel: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  modalBtnCancelText: {
    fontSize: 14,
    fontWeight: '800',
  },
  modalBtnDanger: {
    backgroundColor: '#DC2626',
  },
  modalBtnDangerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  modalBtnPrimary: {
    backgroundColor: '#0A7EA4',
  },
  modalBtnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});