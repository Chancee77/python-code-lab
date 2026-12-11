import { useEffect, useState } from "react";
import { runner, type PyStatus } from "../services/pythonRunner";

export function usePyStatus() {
  const [s, setS] = useState<PyStatus>(runner.getStatus());
  useEffect(() => runner.subscribe(setS), []);
  return s;
}
