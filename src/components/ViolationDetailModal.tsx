/**
 * ViolationDetailModal — the focal point of the prototype
 * Accessed by clicking any row in the ViolationDataGrid
 *
 * TRD Section 4.2:
 *   Trigger: Click row → opens maxWidth="lg" Dialog
 *   Header: Violation number + status chip
 *   Left Column: Hearing Info, Violation Details, Deadline Card
 *   Right Column: Respondent Info (with Skip Trace), Financial Info,
 *                 Answer Generator, Change History, Internal Notes
 */

import { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Typography,
  Chip,
  Card,
  CardContent,
  Divider,
  Button,
  TextField,
  CircularProgress,
  Snackbar,
  Alert,
  Tooltip,
  alpha,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import GavelIcon from '@mui/icons-material/Gavel';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import TimerIcon from '@mui/icons-material/Timer';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import DescriptionIcon from '@mui/icons-material/Description';
import HistoryIcon from '@mui/icons-material/History';
import NoteAltIcon from '@mui/icons-material/NoteAlt';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import BusinessIcon from '@mui/icons-material/Business';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import { useViolations } from '../contexts/ViolationContext';
import { formatDate, daysUntil, isOverdue } from '../utils/dateHelpers';
import { formatCurrency } from '../utils/formatters';
import { getStatusColor } from '../types/violation';
import { getHorizonLevel } from '../utils/horizonSystem';
import { horizonColors } from '../theme';
import { simulateSkipTrace } from '../mock/simulateSkipTrace';
import { simulateAnswerGenerator } from '../mock/simulateAnswerGenerator';
import type { ChangeLogEntry } from '../types/violation';

interface ViolationDetailModalProps {
  violationId: string | null;
  onClose: () => void;
}

/** Renders a labeled info row with consistent formatting */
function InfoRow({ label, value, icon }: { label: string; value: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', py: 0.75 }}>
      {icon && <Box sx={{ mr: 1, mt: 0.25, color: 'text.secondary' }}>{icon}</Box>}
      <Box sx={{ minWidth: 140 }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
          {label}
        </Typography>
      </Box>
      <Box sx={{ flex: 1 }}>
        <Typography variant="body2">{value || '—'}</Typography>
      </Box>
    </Box>
  );
}

/** Section card with icon header */
function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          {icon}
          <Typography variant="subtitle2">{title}</Typography>
        </Box>
        {children}
      </CardContent>
    </Card>
  );
}

const ViolationDetailModal = ({ violationId, onClose }: ViolationDetailModalProps) => {
  const { getViolationById, getRespondentById, updateRespondent, changeLogs } = useViolations();

  // Skip trace state
  const [skipTraceLoading, setSkipTraceLoading] = useState(false);
  const [skipTraceToast, setSkipTraceToast] = useState(false);

  // Answer generator state
  const [answerText, setAnswerText] = useState('');
  const [answerLoading, setAnswerLoading] = useState(false);

  // Internal notes state
  const [notes, setNotes] = useState('');

  const violation = violationId ? getViolationById(violationId) : undefined;
  const respondent = violation ? getRespondentById(violation.respondentId) : undefined;
  const violationChangeLogs: ChangeLogEntry[] = violation ? (changeLogs[violation.id] || []) : [];

  /** Run simulated skip trace — 1.5s delay, then reveals fake contact info */
  const handleSkipTrace = useCallback(async () => {
    if (!respondent) return;
    setSkipTraceLoading(true);
    const result = await simulateSkipTrace();
    updateRespondent(respondent.id, { email: result.email, phone: result.phone });
    setSkipTraceLoading(false);
    setSkipTraceToast(true);
  }, [respondent, updateRespondent]);

  /** Generate answer text from templates */
  const handleGenerateAnswer = useCallback(async () => {
    if (!violation) return;
    setAnswerLoading(true);
    const text = await simulateAnswerGenerator(violation);
    setAnswerText(text);
    setAnswerLoading(false);
  }, [violation]);

  if (!violation) return null;

  const horizonLevel = getHorizonLevel(violation.hearingDate);
  const horizonColor = horizonColors[horizonLevel];
  const daysRemaining = daysUntil(violation.hearingDate);
  const overdue = isOverdue(violation.hearingDate);

  // Deadline card calculation (based on decisionMailDate if present)
  const deadlineDays = violation.decisionMailDate
    ? 30 - Math.abs(daysUntil(violation.decisionMailDate))
    : null;
  const deadlineUrgent = deadlineDays !== null && deadlineDays <= 3;

  return (
    <>
      <Dialog open={!!violationId} onClose={onClose} maxWidth="lg" fullWidth>
        {/* Header: violation number + status chip */}
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <GavelIcon color="primary" />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                ECB Violation {violation.violationNumber}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {violation.address}
              </Typography>
            </Box>
            <Chip label={violation.status} color={getStatusColor(violation.status)} size="small" />
            {violation.hasSilentChange && (
              <Tooltip title="This violation has had silent changes" arrow>
                <WarningAmberIcon color="error" />
              </Tooltip>
            )}
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>

            {/* ====== LEFT COLUMN ====== */}
            <Box sx={{ width: { xs: '100%', md: '50%' } }}>

              {/* Hearing Information Card */}
              <SectionCard title="Hearing Information" icon={<CalendarTodayIcon fontSize="small" color="primary" />}>
                <InfoRow label="Hearing Date" value={
                  <Chip
                    label={formatDate(violation.hearingDate)}
                    size="small"
                    sx={{ backgroundColor: alpha(horizonColor, 0.12), color: horizonColor, fontWeight: 500 }}
                  />
                } />
                <InfoRow label="Hearing Time" value={violation.hearingTime} />
                <InfoRow label="Status" value={
                  <Chip label={violation.status} size="small" color={getStatusColor(violation.status)} />
                } />
                <InfoRow label="Hearing Result" value={violation.hearingResult} />
                <InfoRow label="Days Remaining" value={
                  overdue
                    ? <Typography variant="body2" color="error.main" sx={{ fontWeight: 600 }}>OVERDUE ({Math.abs(daysRemaining)} days past)</Typography>
                    : <Typography variant="body2" sx={{ fontWeight: 600, color: horizonColor }}>{daysRemaining} days</Typography>
                } />
              </SectionCard>

              {/* Violation Details Card */}
              <SectionCard title="Violation Details" icon={<InfoOutlinedIcon fontSize="small" color="primary" />}>
                <InfoRow label="Violation Date" value={formatDate(violation.violationDate)} />
                <InfoRow label="Violation Type" value={violation.violationType} />
                <InfoRow label="Section of Law" value={violation.sectionOfLaw} />
                <InfoRow label="Infraction Code" value={violation.infractionCodes} />
                <InfoRow label="Issuing Office" value={violation.issuingOffice} />
                <InfoRow label="Certification" value={violation.certificationStatus || 'Not Certified'} />
              </SectionCard>

              {/* Property / Location Card */}
              <SectionCard title="Property Information" icon={<LocationOnIcon fontSize="small" color="primary" />}>
                <InfoRow label="Address" value={violation.address} />
                <InfoRow label="Borough" value={violation.borough} />
                <InfoRow label="BIN" value={violation.bin} />
                <InfoRow label="Block" value={violation.block} />
                <InfoRow label="Lot" value={violation.lot} />
                <InfoRow label="Community Board" value={violation.communityBoard} />
              </SectionCard>

              {/* Deadline Card */}
              <SectionCard title="Late Fee Deadline" icon={<TimerIcon fontSize="small" color={deadlineUrgent ? 'error' : 'primary'} />}>
                {violation.decisionMailDate ? (
                  <>
                    <InfoRow label="Decision Mailed" value={formatDate(violation.decisionMailDate)} />
                    <InfoRow label="30-Day Deadline" value={
                      <Chip
                        label={deadlineDays !== null && deadlineDays > 0 ? `${deadlineDays} days remaining` : 'EXPIRED'}
                        size="small"
                        color={deadlineUrgent ? 'error' : 'default'}
                        sx={{ fontWeight: 600 }}
                      />
                    } />
                  </>
                ) : (
                  <Typography variant="body2" color="text.disabled">No decision mail date on record</Typography>
                )}
              </SectionCard>
            </Box>

            {/* ====== RIGHT COLUMN ====== */}
            <Box sx={{ width: { xs: '100%', md: '50%' } }}>

              {/* Respondent Information Card — with Skip Trace */}
              <SectionCard title="Respondent Information" icon={<PersonSearchIcon fontSize="small" color="primary" />}>
                <InfoRow
                  label="Company"
                  value={respondent?.name || violation.respondentName}
                  icon={<BusinessIcon sx={{ fontSize: 16 }} />}
                />

                {/* Skip Trace results or button */}
                {respondent?.email ? (
                  <>
                    <InfoRow label="Email" value={respondent.email} icon={<EmailIcon sx={{ fontSize: 16 }} />} />
                    <InfoRow label="Phone" value={respondent.phone} icon={<PhoneIcon sx={{ fontSize: 16 }} />} />
                  </>
                ) : (
                  <Box sx={{ mt: 1.5 }}>
                    <Button
                      variant="contained"
                      color="secondary"
                      size="small"
                      startIcon={skipTraceLoading ? <CircularProgress size={16} color="inherit" /> : <PersonSearchIcon />}
                      onClick={handleSkipTrace}
                      disabled={skipTraceLoading}
                      fullWidth
                    >
                      {skipTraceLoading ? 'Running Skip Trace...' : 'Run Skip Trace'}
                    </Button>
                    <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5, textAlign: 'center' }}>
                      Simulates a 1.5s API lookup for contact information
                    </Typography>
                  </Box>
                )}
              </SectionCard>

              {/* Financial Information Card */}
              <SectionCard title="Financial Information" icon={<AttachMoneyIcon fontSize="small" color="primary" />}>
                <InfoRow label="Penalty Amount" value={
                  <Typography variant="body2" sx={{ fontWeight: 700, color: 'error.main', fontSize: '1rem' }}>
                    {formatCurrency(violation.penaltyAmount)}
                  </Typography>
                } />
                <InfoRow label="Amount Paid" value={formatCurrency(violation.amountPaid)} />
                <InfoRow label="Balance Due" value={
                  <Typography variant="body2" sx={{ fontWeight: 600, color: violation.amountBalanceDue > 0 ? 'warning.dark' : 'success.main' }}>
                    {formatCurrency(violation.amountBalanceDue)}
                  </Typography>
                } />
                {violation.latePenaltyAmount > 0 && (
                  <InfoRow label="Late Penalty" value={
                    <Typography variant="body2" color="error.main">{formatCurrency(violation.latePenaltyAmount)}</Typography>
                  } />
                )}
              </SectionCard>

              {/* Answer Generator Widget */}
              <SectionCard title="Answer Generator" icon={<DescriptionIcon fontSize="small" color="primary" />}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleGenerateAnswer}
                  disabled={answerLoading}
                  startIcon={answerLoading ? <CircularProgress size={16} /> : <DescriptionIcon />}
                  sx={{ mb: 1.5 }}
                >
                  {answerLoading ? 'Generating...' : 'Generate Answer'}
                </Button>
                <TextField
                  multiline
                  rows={5}
                  fullWidth
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Click 'Generate Answer' to pre-fill with a template response..."
                  variant="outlined"
                  size="small"
                />
              </SectionCard>

              {/* Change History Card */}
              <SectionCard title="Change History" icon={<HistoryIcon fontSize="small" color="primary" />}>
                {violationChangeLogs.length > 0 ? (
                  <Box>
                    {violationChangeLogs.map((entry, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          gap: 1.5,
                          py: 1,
                          borderBottom: idx < violationChangeLogs.length - 1 ? '1px solid' : 'none',
                          borderColor: 'divider',
                        }}
                      >
                        {/* Timeline dot */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 0.5 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'error.main' }} />
                          {idx < violationChangeLogs.length - 1 && (
                            <Box sx={{ width: 2, flexGrow: 1, backgroundColor: 'divider', mt: 0.5 }} />
                          )}
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(entry.date)}
                          </Typography>
                          <Typography variant="body2">
                            <strong>{entry.field}</strong>: {entry.oldValue} → {entry.newValue}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.disabled">No change history recorded</Typography>
                )}
              </SectionCard>

              {/* Internal Notes Card */}
              <SectionCard title="Internal Notes" icon={<NoteAltIcon fontSize="small" color="primary" />}>
                <TextField
                  multiline
                  rows={3}
                  fullWidth
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add internal notes about this violation..."
                  variant="outlined"
                  size="small"
                />
                <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
                  Notes are saved to local state for this session
                </Typography>
              </SectionCard>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Skip Trace success toast */}
      <Snackbar open={skipTraceToast} autoHideDuration={3000} onClose={() => setSkipTraceToast(false)}>
        <Alert severity="success" onClose={() => setSkipTraceToast(false)} sx={{ width: '100%' }}>
          Skip trace complete — contact information retrieved
        </Alert>
      </Snackbar>
    </>
  );
};

export default ViolationDetailModal;
