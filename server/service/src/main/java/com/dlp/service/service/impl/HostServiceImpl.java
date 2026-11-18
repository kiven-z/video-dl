package com.dlp.service.service.impl;

import com.dlp.service.service.HostService;
import org.springframework.stereotype.Service;

import javax.swing.JFileChooser;
import javax.swing.SwingUtilities;
import java.lang.reflect.InvocationTargetException;
import java.util.concurrent.atomic.AtomicReference;

/**
 * 本机交互实现
 *
 * @author Kiven
 */
@Service
public class HostServiceImpl implements HostService {

	/**
	 * {@inheritDoc}
	 */
	@Override
	public String pick(int mode) {
		AtomicReference<String> selected = new AtomicReference<>();
		try {
			SwingUtilities.invokeAndWait(() -> {
				JFileChooser chooser = new JFileChooser();
				chooser.setFileSelectionMode(mode);
				if (chooser.showOpenDialog(null) == JFileChooser.APPROVE_OPTION) {
					selected.set(chooser.getSelectedFile().getAbsolutePath());
				}
			});
		}
		catch (InterruptedException exception) {
			Thread.currentThread().interrupt();
			throw new IllegalStateException("Failed to open file dialog", exception);
		}
		catch (InvocationTargetException exception) {
			throw new IllegalStateException("Failed to open file dialog", exception);
		}
		return selected.get();
	}

}
