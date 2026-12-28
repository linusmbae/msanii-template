<?php
// Msanii — Ticket PDF Generator
// Ticket pass design matching ticket.html, with a real scannable QR code (no external deps)

if (!function_exists('generateTicketPdf')) {
    function generateTicketPdf(
        string $ticketId,
        string $eventTitle,
        string $tierName,
        string $eventDate,
        string $eventTime,
        string $venue,
        string $attendeeName,
        int $quantity,
        float $amount,
        string $email = '',
        string $phone = '',
        string $created = ''
    ): string {
        $pdf = new _TicketPDF();
        $pdf->setPageSize(400, 560);

        // Brand colors
        $primary = [0.918, 0, 0.196];      // #ea0032
        $primaryDark = [0.718, 0, 0.153];  // #b70027
        $surface2 = [0.957, 0.969, 0.984]; // #f4f7fb
        $border = [0.886, 0.91, 0.941];    // #e2e8f0
        $muted = [0.392, 0.451, 0.533];    // #64748b
        $text = [0.122, 0.122, 0.122];     // #1f2937
        $white = [1, 1, 1];

        // Page size: smaller than A5 (420x595pt)
        $pdf->setPageSize(400, 560);
        $pageW = 400;
        $pageH = 560;

        // Ticket card dimensions (centered on page)
        $cardW = 348;
        $cardH = 495;
        $cardX = ($pageW - $cardW) / 2;
        $cardY = 26; // from top

        // ===== Draw ticket card outline =====
        $pdf->setFillColor($white[0], $white[1], $white[2]);
        $pdf->rect($cardX, $cardY, $cardW, $cardH, 'f');
        $pdf->setStrokeColor($border[0], $border[1], $border[2]);
        $pdf->setLineWidth(2);
        $pdf->rect($cardX, $cardY, $cardW, $cardH, 's');

        // ===== Ticket stub: horizontal top strip (repeating red/white) =====
        $stubH = 10;
        $pdf->setFillColor($primary[0], $primary[1], $primary[2]);
        $pdf->rect($cardX, $cardY, $cardW, $stubH, 'f');
        // white repeating gaps
        $pdf->setFillColor($white[0], $white[1], $white[2]);
        $gapW = 16;
        $redW = 14;
        $period = $redW + $gapW;
        $x = $cardX;
        while ($x < $cardX + $cardW) {
            $w = min($gapW, $cardX + $cardW - $x - $redW);
            if ($w > 0) {
                $pdf->rect($x + $redW, $cardY, $w, $stubH, 'f');
            }
            $x += $period;
        }

        $innerX = $cardX + 16;
        $innerW = $cardW - 32;
        $y = $cardY + $stubH + 12;

        // ===== Header: event title (left) + ticket code badge (right) =====
        $pdf->setFillColor($surface2[0], $surface2[1], $surface2[2]);
        $pdf->rect($innerX, $y, $innerW, 64, 'f');
        $pdf->setStrokeColor($border[0], $border[1], $border[2]);
        $pdf->setLineWidth(1);
        $pdf->rect($innerX, $y, $innerW, 64, 's');

        $pdf->setFillColor($text[0], $text[1], $text[2]);
        $pdf->setFont('Helvetica-Bold', 12);
        $pdf->text($innerX, $y + 13, $eventTitle);

        $meta = $eventDate . ' · ' . $eventTime . ' · ' . $venue;
        $pdf->setFillColor($muted[0], $muted[1], $muted[2]);
        $pdf->setFont('Helvetica', 7.5);
        $pdf->text($innerX, $y + 25, $meta);

        // Ticket code badge (top right of header)
        $code = strtoupper($ticketId);
        $pdf->setFont('Helvetica-Bold', 7.5);
        $codeW = 7 + strlen($code) * 4.5 + 7;
        $codeX = $innerX + $innerW - $codeW;
        $codeY = $y + 12;
        $codeH = 16;
        $pdf->setFillColor($primary[0], $primary[1], $primary[2]);
        $pdf->rect($codeX, $codeY, $codeW, $codeH, 'f');
        $pdf->setFillColor($white[0], $white[1], $white[2]);
        $pdf->text($codeX + 5, $codeY + 10, $code);

        $y += 64 + 14;

        // ===== Body fields: label (left, uppercase, muted) + value (right, bold) =====
        $fields = [
            'Attendee' => $attendeeName,
            'Tier' => $tierName,
            'Ticket ID' => strtoupper($ticketId),
            'Quantity' => (string)$quantity,
            'Amount Paid' => 'KSh ' . number_format($amount, 2),
            'Status' => 'Valid',
            'Email' => $email ?: '—',
            'Phone' => $phone ?: '—',
            'Venue' => $venue,
            'Purchased' => $created ?: '—',
        ];

        $fieldGap = 15;
        foreach ($fields as $label => $value) {
            $pdf->setFillColor($muted[0], $muted[1], $muted[2]);
            $pdf->setFont('Helvetica-Bold', 6);
            $pdf->text($innerX, $y, strtoupper($label));

            $pdf->setFillColor($text[0], $text[1], $text[2]);
            $pdf->setFont('Helvetica-Bold', 9);
            $valW = strlen($value) * 4.8;
            $pdf->text($innerX + $innerW - $valW, $y, $value);
            $y += $fieldGap;
        }

        $y += 5;

        // ===== QR section: real scannable QR code =====
        $pdf->setFillColor($muted[0], $muted[1], $muted[2]);
        $pdf->setFont('Helvetica-Bold', 6);
        $pdf->text($innerX, $y, 'SCAN AT GATE FOR ENTRY');
        $y += 10;

        $qrSize = 70;
        $qrX = $innerX + ($innerW - $qrSize) / 2;
        $qrMatrix = _QrCode::encode($ticketId, 'M');
        $qrCount = count($qrMatrix);
        $module = $qrSize / $qrCount;

        $pdf->setFillColor($text[0], $text[1], $text[2]);
        for ($r = 0; $r < $qrCount; $r++) {
            for ($c = 0; $c < $qrCount; $c++) {
                if ($qrMatrix[$r][$c]) {
                    $pdf->rect($qrX + $c * $module, $y + $r * $module, $module, $module, 'f');
                }
            }
        }

        $y += $qrSize + 10;

        $pdf->setFillColor($muted[0], $muted[1], $muted[2]);
        $pdf->setFont('Helvetica', 6.5);
        $pdf->text($innerX + $innerW / 2 - 42, $y, 'Present this ticket at the gate for entry.');
        $y += 8;
        $pdf->text($innerX + $innerW / 2 - 48, $y, 'Each ticket can only be scanned once.');

        $y += 18;

        // ===== Notice =====
        $pdf->setFillColor($muted[0], $muted[1], $muted[2]);
        $pdf->setFont('Helvetica', 6);
        $notice = 'This is a digital pass issued directly by Prince Indah. Present the QR code at the venue entrance for verification.';
        $pdf->text($innerX, $y, $notice);

        return $pdf->output();
    }
}

/* ============================================================
   Pure-PHP QR Code encoder (alphanumeric mode, versions 1-5)
   No external dependencies. Produces a boolean matrix.
   ============================================================ */
class _QrCode {
    private static $exp = [];
    private static $log = [];
    private static $initialized = false;

    // Version -> [EC L, M, Q, H] each = [totalCodewords, dataCodewords]
    private static $EC_TABLE = [
        1  => [[26, 7],  [26, 10], [26, 13], [26, 14]],
        2  => [[44, 17], [44, 22], [44, 25], [44, 28]],
        3  => [[70, 27], [70, 34], [70, 39], [70, 42]],
        4  => [[100, 40], [100, 52], [100, 57], [100, 62]],
        5  => [[134, 58], [134, 74], [134, 83], [134, 90]],
    ];

    private static function initGalois() {
        if (self::$initialized) return;
        $x = 1;
        for ($i = 0; $i < 255; $i++) {
            self::$exp[$i] = $x;
            self::$log[$x] = $i;
            $x <<= 1;
            if ($x & 0x100) $x ^= 0x11D;
        }
        self::$log[1] = 0;
        self::$exp[255] = 1;
        self::$initialized = true;
    }

    private static function gfMul(int $a, int $b): int {
        if ($a == 0 || $b == 0) return 0;
        return self::$exp[(self::$log[$a] + self::$log[$b]) % 255];
    }

    private static function gfPow(int $a, int $n): int {
        if ($n == 0) return 1;
        if ($a == 0) return 0;
        return self::$exp[(self::$log[$a] * $n) % 255];
    }

    private static function rsGeneratorPoly(int $nsym): array {
        $g = [1];
        for ($i = 0; $i < $nsym; $i++) {
            $next = [];
            $root = self::gfPow(2, $i);
            for ($j = 0; $j <= count($g); $j++) {
                $next[$j] = ($j < count($g) ? $g[$j] : 0);
                if ($j > 0) {
                    $next[$j] ^= self::gfMul($g[$j - 1], $root);
                }
            }
            $g = $next;
        }
        return $g;
    }

    private static function rsEncode(array $data, int $nsym): array {
        $gen = self::rsGeneratorPoly($nsym);
        $msg = array_pad([], count($data) + $nsym, 0);
        for ($i = 0; $i < count($data); $i++) $msg[$i] = $data[$i];
        for ($i = 0; $i < count($data); $i++) {
            $coef = $msg[$i];
            if ($coef != 0) {
                $logCoef = self::$log[$coef];
                for ($j = 1; $j < count($gen); $j++) {
                    $msg[$i + $j] ^= self::gfMul($gen[$j], self::gfPow(2, $logCoef));
                }
            }
        }
        return array_slice($msg, count($data), $nsym);
    }

    private static function strToBits(string $text): string {
        $bits = '';
        $len = strlen($text);
        $i = 0;
        while ($i < $len) {
            if ($i + 1 < $len) {
                $v = self::alphanumValue($text[$i]) * 45 + self::alphanumValue($text[$i + 1]);
                $bits .= str_pad(decbin($v), 11, '0', STR_PAD_LEFT);
                $i += 2;
            } else {
                $v = self::alphanumValue($text[$i]);
                $bits .= str_pad(decbin($v), 6, '0', STR_PAD_LEFT);
                $i++;
            }
        }
        return $bits;
    }

    private static function alphanumValue(string $ch): int {
        $set = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
        $pos = strpos($set, $ch);
        return $pos === false ? 0 : $pos;
    }

    public static function encode(string $data, string $level = 'M') {
        self::initGalois();

        $levels = ['L' => 0, 'M' => 1, 'Q' => 2, 'H' => 3];
        $li = $levels[$level] ?? 1;

        // Choose smallest version that fits
        $version = 1;
        $maxVersion = 5;
        $dataBits = '';
        while ($version <= $maxVersion) {
            $table = self::$EC_TABLE[$version];
            $total = $table[$li][0];
            $datacw = $table[$li][1];
            $dataBits = '0010' . str_pad(decbin(strlen($data)), 9, '0', STR_PAD_LEFT) . self::strToBits($data);
            // terminator
            $capBits = $datacw * 8;
            $need = strlen($dataBits);
            $pad = min(4, $capBits - $need);
            $dataBits .= str_repeat('0', $pad);
            // pad to byte boundary
            while (strlen($dataBits) % 8 !== 0) $dataBits .= '0';
            // fill with pad bytes
            $padBytes = [0xEC, 0x11];
            $pb = 0;
            while (strlen($dataBits) / 8 < $datacw) {
                $byte = $padBytes[$pb % 2];
                $dataBits .= str_pad(decbin($byte), 8, '0', STR_PAD_LEFT);
                $pb++;
            }
            if (strlen($dataBits) / 8 <= $datacw) break;
            $version++;
        }

        // Convert bitstring to data codewords
        $dataCodewords = [];
        for ($i = 0; $i < strlen($dataBits); $i += 8) {
            $dataCodewords[] = bindec(substr($dataBits, $i, 8));
        }

        $table = self::$EC_TABLE[$version];
        $total = $table[$li][0];
        $datacw = $table[$li][1];
        $ecw = $total - $datacw;

        $ecCodewords = self::rsEncode($dataCodewords, $ecw);

        // Interleave: data codewords then EC codewords (single block for v1-5)
        $codewords = array_merge($dataCodewords, $ecCodewords);

        // Build matrix
        $size = 17 + 4 * $version;
        $matrix = [];
        for ($r = 0; $r < $size; $r++) {
            for ($c = 0; $c < $size; $c++) {
                $matrix[$r][$c] = null;
            }
        }

        // Finder patterns (7x7 at three corners)
        self::placeFinder($matrix, 0, 0);
        self::placeFinder($matrix, 0, $size - 7);
        self::placeFinder($matrix, $size - 7, 0);

        // Separators (1-cell white border around each finder)
        for ($i = 0; $i < 7; $i++) {
            $matrix[7][$i] = false;
            $matrix[$i][7] = false;
        }
        for ($i = 0; $i < 7; $i++) {
            $matrix[7][$size - 7 + $i] = false;
            $matrix[$size - 8][$i] = false;
        }
        for ($i = 0; $i < 7; $i++) {
            $matrix[$size - 8][$size - 7 + $i] = false;
            $matrix[$size - 7 + $i][7] = false;
        }

        // Timing patterns
        for ($i = 8; $i < $size - 8; $i++) {
            if ($matrix[6][$i] === null) $matrix[6][$i] = ($i % 2 == 0);
            if ($matrix[$i][6] === null) $matrix[$i][6] = ($i % 2 == 0);
        }

        // Alignment patterns (version >= 2)
        if ($version >= 2) {
            $apat = [6];
            if ($version == 2) $apat[] = $size - 7;
            elseif ($version == 3) $apat[] = $size - 7;
            elseif ($version == 4) $apat = [6, $size - 7];
            elseif ($version == 5) $apat = [6, $size - 7];
            foreach ($apat as $ra) {
                foreach ($apat as $ca) {
                    if ($matrix[$ra][$ca] !== null) continue; // skip if overlapping finder/timing
                    for ($dy = -2; $dy <= 2; $dy++) {
                        for ($dx = -2; $dx <= 2; $dx++) {
                            $r = $ra + $dy; $c = $ca + $dx;
                            if ($r >= 0 && $r < $size && $c >= 0 && $c < $size && $matrix[$r][$c] === null) {
                                if (abs($dy) == 2 || abs($dx) == 2 || ($dy == 0 && $dx == 0)) {
                                    $matrix[$r][$c] = true;
                                } else {
                                    $matrix[$r][$c] = false;
                                }
                            }
                        }
                    }
                }
            }
        }

        // Version info (version >= 7) - skip, we only do v1-5

        // Track which cells are function patterns (so mask doesn't touch them)
        $isFunction = [];
        for ($r = 0; $r < $size; $r++) {
            for ($c = 0; $c < $size; $c++) {
                $isFunction[$r][$c] = ($matrix[$r][$c] !== null);
            }
        }

        // Place data bits (zigzag: column by column, alternating direction, skip col 6)
        $bits = '';
        foreach ($codewords as $cw) {
            $bits .= str_pad(decbin($cw), 8, '0', STR_PAD_LEFT);
        }
        $remainder = $total * 8 - strlen($bits);
        $bits .= str_repeat('0', $remainder);

        $bitIdx = 0;
        $goingUp = true;
        for ($col = $size - 1; $col >= 0 && $bitIdx < strlen($bits); $col--) {
            if ($col == 6) continue; // skip vertical timing pattern column
            if ($goingUp) {
                for ($row = $size - 1; $row >= 0 && $bitIdx < strlen($bits); $row--) {
                    if ($matrix[$row][$col] === null) {
                        $matrix[$row][$col] = ($bits[$bitIdx] == '1');
                        $bitIdx++;
                    }
                }
            } else {
                for ($row = 0; $row < $size && $bitIdx < strlen($bits); $row++) {
                    if ($matrix[$row][$col] === null) {
                        $matrix[$row][$col] = ($bits[$bitIdx] == '1');
                        $bitIdx++;
                    }
                }
            }
            $goingUp = !$goingUp;
        }

        // Apply mask pattern 0: (r + c) % 2 == 0 (data cells only)
        $mask = 0;
        for ($r = 0; $r < $size; $r++) {
            for ($c = 0; $c < $size; $c++) {
                if (!$isFunction[$r][$c]) {
                    if ((($r + $c) % 2) == 0) {
                        $matrix[$r][$c] = !$matrix[$r][$c];
                    }
                }
            }
        }

        // Place format info (around top-left finder pattern)
        $fmt = self::formatInfoBits($li, $mask);
        $fmtBits = str_split($fmt);
        $idx = 0;
        for ($i = 0; $i < 8; $i++) {
            $matrix[8][$i] = ($fmtBits[$idx++] == '1');
        }
        $matrix[8][8] = ($fmtBits[$idx++] == '1');
        for ($i = $size - 1; $i >= $size - 8 && $idx < 15; $i--) {
            $matrix[$i][8] = ($fmtBits[$idx++] == '1');
        }

        // Safety: fill any remaining null cells (white)
        for ($r = 0; $r < $size; $r++) {
            for ($c = 0; $c < $size; $c++) {
                if ($matrix[$r][$c] === null) {
                    $matrix[$r][$c] = false;
                }
            }
        }

        return $matrix;
    }

    private static function placeFinder(array &$matrix, int $row, int $col): void {
        for ($dy = -1; $dy <= 7; $dy++) {
            for ($dx = -1; $dx <= 7; $dx++) {
                $r = $row + $dy; $c = $col + $dx;
                if ($r < 0 || $r >= count($matrix) || $c < 0 || $c >= count($matrix)) continue;
                $val = false;
                if (($dy == 0 || $dy == 6) && ($dx >= 0 && $dx <= 6)) $val = true;
                elseif (($dx == 0 || $dx == 6) && ($dy >= 0 && $dy <= 6)) $val = true;
                elseif ($dy >= 2 && $dy <= 4 && $dx >= 2 && $dx <= 4) $val = true;
                $matrix[$r][$c] = $val;
            }
        }
    }

    private static function formatInfoBits(string $level, int $mask): string {
        // Level bits: L=01, M=00, Q=11, H=10
        $lvlBits = ['L' => '01', 'M' => '00', 'Q' => '11', 'H' => '10'];
        $levels = ['L' => 'L', 'M' => 'M', 'Q' => 'Q', 'H' => 'H'];
        $lvl = $lvlBits[$levels[$level] ?? 'M'];
        $maskBits = str_pad(decbin($mask), 3, '0', STR_PAD_LEFT);
        $data = $lvl . $maskBits; // 5 bits
        // Append generator polynomial remainder (BCH(15,5))
        $gen = 0b10100110111; // 1335
        $val = bindec($data) << 10;
        for ($i = 14; $i >= 5; $i--) {
            if (($val >> $i) & 1) {
                $val ^= $gen << ($i - 5);
            }
        }
        $rem = $val & 0x3FF; // 10 bits
        $code = (bindec($data) << 10) | $rem; // 15 bits
        // XOR with mask 0b101010000010010
        $code ^= 0b101010000010010;
        return str_pad(decbin($code), 15, '0', STR_PAD_LEFT);
    }
}

/* ============================================================
   Minimal PDF generator (no external deps)
   ============================================================ */
class _TicketPDF {
    private $objects = [];
    private $objNum = 0;
    private $pages = [];
    private ?int $fontNum = null;
    private $width = 612;
    private $height = 792;
    private $contentOps = [];
    private $currentFont = 'Helvetica';
    private $currentSize = 12;
    private $currentFill = [0, 0, 0];
    private $currentStroke = [0, 0, 0];
    private $lineWidth = 1;

    public function setPageSize(float $w, float $h): void {
        $this->width = $w;
        $this->height = $h;
    }

    public function setFont(string $font, float $size): void {
        $this->currentFont = $font;
        $this->currentSize = $size;
    }

    public function setFillColor(float $r, float $g, float $b): void {
        $this->currentFill = [$r, $g, $b];
    }

    public function setStrokeColor(float $r, float $g, float $b): void {
        $this->currentStroke = [$r, $g, $b];
    }

    public function setLineWidth(float $w): void {
        $this->lineWidth = $w;
    }

    public function text(float $x, float $y, string $string): void {
        $esc = str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $string);
        $ops = sprintf(
            "BT /F1 %.2f Tf %.3f %.3f %.3f rg 1 0 0 1 %.1f %.1f Tm (%s) Tj ET\n",
            $this->currentSize,
            $this->currentFill[0],
            $this->currentFill[1],
            $this->currentFill[2],
            $x,
            $this->height - $y,
            $esc
        );
        $this->contentOps[] = $ops;
    }

    public function rect(float $x, float $y, float $w, float $h, string $mode = 'f'): void {
        $py = $this->height - $y - $h;
        $ops = sprintf("%.2f %.2f %.2f %.2f re ", $x, $py, $w, $h);
        if ($mode === 'f') {
            $ops .= sprintf("%.3f %.3f %.3f rg f\n", $this->currentFill[0], $this->currentFill[1], $this->currentFill[2]);
        } elseif ($mode === 's') {
            $ops .= sprintf("%.3f %.3f %.3f RG %.2f w S\n", $this->currentStroke[0], $this->currentStroke[1], $this->currentStroke[2], $this->lineWidth);
        } elseif ($mode === 'fs') {
            $ops .= sprintf("%.3f %.3f %.3f rg f\n", $this->currentFill[0], $this->currentFill[1], $this->currentFill[2]);
            $ops .= sprintf("%.3f %.3f %.3f RG %.2f w S\n", $this->currentStroke[0], $this->currentStroke[1], $this->currentStroke[2], $this->lineWidth);
        }
        $this->contentOps[] = $ops;
    }

    private function newObjNum() {
        $this->objNum++;
        return $this->objNum;
    }

    private function makeObj(int $num, string $content): string {
        return $num . " 0 obj\n" . $content . "\nendobj\n";
    }

    public function addPage() {
        if ($this->fontNum === null) {
            $this->fontNum = $this->newObjNum();
            $this->objects[] = $this->makeObj($this->fontNum, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
        }

        $contentNum = $this->newObjNum();
        $stream = implode('', $this->contentOps);
        $this->contentOps = [];
        $this->objects[] = $this->makeObj($contentNum, sprintf(
            "<< /Length %d >>\nstream\n%s\nendstream\n",
            strlen($stream),
            $stream
        ));

        $pageNum = $this->newObjNum();
        $this->objects[] = $this->makeObj($pageNum, sprintf(
            "<< /Type /Page /Parent %d 0 R /MediaBox [0 0 %d %d] /Contents %d 0 R /Resources << /Font << /F1 %d 0 R >> >> >>",
            0,
            $this->width,
            $this->height,
            $contentNum,
            $this->fontNum
        ));
        $this->pages[] = $pageNum;
    }

    public function output($filename = null) {
        if ($this->fontNum === null) {
            $this->fontNum = $this->newObjNum();
            $this->objects[] = $this->makeObj($this->fontNum, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
        }
        if (!empty($this->contentOps)) {
            $this->addPage();
        }

        $catalogNum = $this->newObjNum();
        $pagesNum = $this->newObjNum();

        $finalObjects = [];
        $finalObjects[] = $this->makeObj($catalogNum, "<< /Type /Catalog /Pages {$pagesNum} 0 R >>");
        $kidsStr = implode(' ', array_map(fn($p) => $p . ' 0 R', $this->pages));
        $finalObjects[] = $this->makeObj($pagesNum, "<< /Type /Pages /Kids [{$kidsStr}] /Count " . count($this->pages) . " >>");

        foreach ($this->objects as $objStr) {
            if (strpos($objStr, '/Type /Page') !== false) {
                $objStr = str_replace('/Parent 0 0 R', '/Parent ' . $pagesNum . ' 0 R', $objStr);
            }
            $finalObjects[] = $objStr;
        }

        $pdf = "%PDF-1.4\n";
        $offsets = [];
        foreach ($finalObjects as $obj) {
            $offsets[] = strlen($pdf);
            $pdf .= $obj;
        }

        $xrefPos = strlen($pdf);
        $totalObjects = count($finalObjects) + 1;
        $pdf .= "xref\n0 {$totalObjects}\n";
        $pdf .= "0000000000 65535 f \n";
        foreach ($offsets as $off) {
            $pdf .= sprintf("%010d %05d n \n", $off, 0);
        }
        $pdf .= "trailer\n<< /Size {$totalObjects} /Root {$catalogNum} 0 R >>\n";
        $pdf .= "startxref\n{$xrefPos}\n%%EOF\n";

        if ($filename) {
            file_put_contents($filename, $pdf);
        }
        return $pdf;
    }
}

// Direct download endpoint: ?download=1&id=...&eventTitle=...&tierName=...&eventDate=...&eventTime=...&venue=...&attendeeName=...&quantity=...&amount=...&email=...&phone=...&created=...
if (!empty($_GET['download'])) {
    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="ticket_' . strtoupper($_GET['id'] ?? 'ticket') . '.pdf"');
    header('Cache-Control: no-store');
    echo generateTicketPdf(
        $_GET['id'] ?? '',
        $_GET['eventTitle'] ?? '',
        $_GET['tierName'] ?? '',
        $_GET['eventDate'] ?? '',
        $_GET['eventTime'] ?? '',
        $_GET['venue'] ?? '',
        $_GET['attendeeName'] ?? '',
        intval($_GET['quantity'] ?? 1),
        floatval($_GET['amount'] ?? 0),
        $_GET['email'] ?? '',
        $_GET['phone'] ?? '',
        $_GET['created'] ?? ''
    );
    exit;
}

