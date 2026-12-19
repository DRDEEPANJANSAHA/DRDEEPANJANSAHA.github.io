@echo off
echo [TEST] Writing temp PowerShell script ...
powershell -NoProfile -Command "[System.IO.File]::WriteAllText('test_output.txt', 'Hello from temp script')"
echo [TEST] Reading result ...
type test_output.txt
echo [TEST] Done. If you see "Hello from temp script" above, this approach works.
pause
del test_output.txt
