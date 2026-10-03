//@ts-nocheck
import dotenv from 'dotenv';
import { keyServices } from './index';
dotenv.config();

export const keysController = {
  importKeys: async (req, res, next) => {
    try {
      keyServices.importKeys(req.file);
      res.json({ ok: 'ok' });
    } catch (error) {}
  },
  deleteKey: async (req, res, next) => {
    const { id } = req.params;

    try {
      await keyServices.deleteKey(id);
      res.json({ ok: 'ok' });
    } catch (error) {
      next(error);
    }
  },
  deleteMultipleKeys: async (req, res, next) => {
    const { ids } = req.body;

    try {
      await Promise.all(ids.map((id) => keyServices.deleteKey(id)));
      res.status(200).json({ ok: 'ok' });
    } catch (error) {
      next(error);
    }
  },
  searchKeys: async (req, res, next) => {
    try {
      const result = await keyServices.searchKeys(req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
  updateKeyStatus: async (req, res, next) => {
    const { id } = req.params;
    const { status } = req.body;

    try {
      keyValidation.updateKeyStatus({ status });
      const updatedKey = await keyServices.updateKey(id, { status });
      res.json({ status: updatedKey.status });
    } catch (error) {
      next(error);
    }
  },
};
