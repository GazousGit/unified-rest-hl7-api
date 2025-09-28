import type { Prisma, PrismaClient } from '@prisma/client';
import { Router } from 'express';

export default (prisma: PrismaClient) => {
  const router = Router();

  /**
   * @openapi
   * /hl7/sample:
   *   get:
   *     summary: Get a random HL7 patient creation message
   *     tags:
   *       - HL7 Integration
   *     responses:
   *       '200':
   *         description: Patient A28 Sample
   *         content:
   *         application/hl7-v2:
   *           schema:
   *             type: string
   *       '404':
   *         description: No patient found, please create one
   */
  router.get('/sample', async (_req, res, next) => {
    try {
      const patient = await prisma.patient.findFirst({});

      if (!patient) {
        return res.status(404).json({ error: 'NotFound', message: 'Patient not found' });
      }

      const MSH = 'MSH|^~\\&|PRISMA|LOCAL|YOU|RECIEVER|FakeDate|||ADT^A28|123456789|P|2.4\r';
      const pidFields: string[] = [];
      pidFields[0] = 'PID';
      pidFields[1] = '1';
      pidFields[2] = '';
      pidFields[3] = (patient.patient_number || '') + '^^^' + 'PI';
      pidFields[4] = '';
      pidFields[5] = `${patient.last_name || ''}^${patient.first_name || ''}`;
      pidFields[6] = '';
      pidFields[7] = patient.birth_date;
      pidFields[8] = patient.gender ?? '';
      pidFields[9] = '';
      pidFields[10] = '';
      pidFields[11] = '';
      pidFields[12] = '';
      pidFields[13] = patient.phone || '';

      const PID = pidFields.join('|');

      res.setHeader('Content-Type', 'application/hl7-v2');
      return res.status(200).send(MSH + PID);
    } catch (err) {
      next(err);
    }
  });

  /**
   * @openapi
   * /hl7/ADT:
   *   post:
   *     summary: Create a patient if recieve a proper ADT A28 message
   *     tags:
   *       - HL7 Integration
   *     requestBody:
   *       required: true
   *       content:
   *         application/hl7-v2:
   *            schema:
   *              type: string
   *              description: Raw HL7 v2 message (MSH/PID/etc.) as text
   *            example: |
   *              MSH|^~\&|SENDING_APP|SENDING_FACILITY|HEALTHCARE_PRO|HCP_SYSTEM|20240322143500||ADT^A28|12345|P|2.4
   *              PID|1||12345^^^^MR||Lovelace^Ada||18151210|F|||1 Computing Way^^London^^SW1A^GB||+155
   *     responses:
   *       '200':
   *         description: Message processed successfully
   *       '400':
   *         description: Invalid HL7 ADT A28 message
   */
  router.post('/ADT', async (req, res, next) => {
    try {
      const hl7Text = req.body.toString('utf8');
      const segments = hl7Text.replace(/\n/g, '\r').split('\r').filter(Boolean);
      const pid = segments.find((segment: string) => segment.startsWith('PID' + '|'));

      if (!pid) throw new Error('PID segment not found.');

      const Fields = pid.split('|');
      const Components = (val: string, i: number) => (val || '').split('^')[i] || '';
      const pid3 = Fields[3] || '';
      const pid5 = Fields[5] || '';
      const pid7 = Fields[7] || '';
      const pid13 = Fields[13] || '';

      const data: Prisma.PatientCreateInput = {
        patient_number: Components(pid3, 0) || undefined,
        first_name: Components(pid5, 1),
        last_name: Components(pid5, 0),
        birth_date: Components(pid7, 0),
        phone: (pid13.split('~')[0] || '').trim() || undefined
      };

      if (!data.first_name || !data.last_name || !data.birth_date) {
        return res.status(400).json({ error: 'BadRequest', message: 'Invalid HL7 A28 message' });
      }

      await prisma.patient.create({
        data
      });

      const ACK =
        'MSH|^~\\&|HEALTHCARE_PRO|HCP_SYSTEM|SENDING_APP|SENDING_FACILITY|20240322143500||ACK|12345|P|2.4\r' +
        'MSA|AA|12345|Message accepted and processed successfully\r';

      res.setHeader('Content-Type', 'application/hl7-v2');
      return res.status(200).send(ACK);
    } catch (err) {
      next(err);
    }
  });

  return router;
};
