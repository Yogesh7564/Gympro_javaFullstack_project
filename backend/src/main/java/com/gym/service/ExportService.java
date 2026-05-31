package com.gym.service;

import com.gym.entity.Attendance;
import com.gym.entity.Payment;
import com.gym.repository.AttendanceRepository;
import com.gym.repository.PaymentRepository;
import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Element;
import com.itextpdf.text.FontFactory;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExportService {

    private final AttendanceRepository attendanceRepository;
    private final PaymentRepository paymentRepository;

    public byte[] exportAttendanceToExcel(LocalDate start, LocalDate end) throws IOException {
        List<Attendance> records = attendanceRepository.findBetweenDates(start, end);

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Attendance");

            // Header row
            Row header = sheet.createRow(0);
            String[] columns = {"Member ID", "Member Name", "Date", "Check In", "Check Out", "Status"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                CellStyle style = workbook.createCellStyle();
                org.apache.poi.ss.usermodel.Font font = workbook.createFont();
                font.setBold(true);
                style.setFont(font);
                cell.setCellStyle(style);
            }

            // Data rows
            int rowNum = 1;
            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            DateTimeFormatter ttf = DateTimeFormatter.ofPattern("HH:mm");
            for (Attendance a : records) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(a.getMember().getMembershipId());
                row.createCell(1).setCellValue(a.getMember().getUser().getFirstName() + " " + a.getMember().getUser().getLastName());
                row.createCell(2).setCellValue(a.getAttendanceDate().format(dtf));
                row.createCell(3).setCellValue(a.getCheckInTime() != null ? a.getCheckInTime().format(ttf) : "");
                row.createCell(4).setCellValue(a.getCheckOutTime() != null ? a.getCheckOutTime().format(ttf) : "");
                row.createCell(5).setCellValue(a.getStatus().name());
            }

            for (int i = 0; i < columns.length; i++) sheet.autoSizeColumn(i);

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    public byte[] exportPaymentsToPdf(LocalDate start, LocalDate end) throws DocumentException {
        List<Payment> payments = paymentRepository.findAll().stream()
                .filter(p -> p.getPaymentDate() != null &&
                        !p.getPaymentDate().toLocalDate().isBefore(start) &&
                        !p.getPaymentDate().toLocalDate().isAfter(end))
                .toList();

        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PdfWriter.getInstance(document, out);
        document.open();

        com.itextpdf.text.Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16);
        Paragraph title = new Paragraph("Payment Report", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        document.add(new Paragraph(" "));

        PdfPTable table = new PdfPTable(5);
        table.setWidthPercentage(100);

        String[] headers = {"Transaction ID", "Member", "Amount", "Method", "Status"};
        for (String h : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));
            cell.setBackgroundColor(BaseColor.LIGHT_GRAY);
            cell.setPadding(5);
            table.addCell(cell);
        }

        for (Payment p : payments) {
            table.addCell(p.getTransactionId());
            table.addCell(p.getMember().getUser().getFirstName() + " " + p.getMember().getUser().getLastName());
            table.addCell("₹" + p.getAmount().toString());
            table.addCell(p.getPaymentMethod().name());
            table.addCell(p.getStatus().name());
        }

        document.add(table);
        document.close();
        return out.toByteArray();
    }
}
