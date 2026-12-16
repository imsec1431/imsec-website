import mongoose from "mongoose";
import multer from "multer";
import auditPlugin from "./auditPlugin.js";
import { auditStorage } from "./auditContext.js";

/* =========================================================
   Imported FIRST in server.js so that:
   1. the audit plugin is attached to every schema compiled
      afterwards (all project models);
   2. multer middlewares keep the audit request context
      (busboy callbacks would otherwise lose it).
========================================================= */

mongoose.plugin(auditPlugin);

const MulterProto = Object.getPrototypeOf(multer());
if (MulterProto && typeof MulterProto._makeMiddleware === "function" && !MulterProto.__auditPatched) {
  const original = MulterProto._makeMiddleware;
  MulterProto._makeMiddleware = function patchedMakeMiddleware(...args) {
    const middleware = original.apply(this, args);
    return (req, res, next) => {
      const store = auditStorage.getStore();
      if (!store) return middleware(req, res, next);
      return middleware(req, res, (...nextArgs) => auditStorage.run(store, () => next(...nextArgs)));
    };
  };
  MulterProto.__auditPatched = true;
}
